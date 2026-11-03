<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Trade;
use App\Models\User;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AttendanceTradeTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Trade $carpentry;
    protected Trade $masonry;
    protected Worker $worker1;
    protected Worker $worker2;
    protected Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->carpentry = Trade::create([
            'name' => 'Carpentry',
            'description' => 'Woodwork and joinery',
            'status' => 'active',
        ]);

        $this->masonry = Trade::create([
            'name' => 'Masonry & Concrete Works',
            'description' => 'Brickwork and concrete',
            'status' => 'active',
        ]);

        $this->worker1 = Worker::create([
            'worker_code' => 'WRK-001',
            'name' => 'Ruwan Jayasinghe',
            'trade_id' => $this->carpentry->id,
            'status' => 'active',
        ]);

        $this->worker2 = Worker::create([
            'worker_code' => 'WRK-002',
            'name' => 'Kamal Gunaratne',
            'trade_id' => $this->masonry->id,
            'status' => 'active',
        ]);

        $client = \App\Models\Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Apex Developments PLC',
            'status' => 'active',
        ]);

        $this->project = Project::create([
            'client_id' => $client->id,
            'project_code' => 'PRJ-2026-001',
            'title' => 'Cinnamon Gardens Luxury Villa Residence',
            'status' => 'Active',
            'contract_amount' => 5000000.00,
            'start_date' => now()->toDateString(),
        ]);
    }

    /**
     * Test that trade is available on the worker directory and registration form (MST-04 / WRK-01).
     */
    public function test_trade_is_available_on_worker_forms(): void
    {
        $response = $this->actingAs($this->admin)->get(route('workforce.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Index')
            ->has('trades')
            ->has('workers.data', 2)
            ->where('workers.data.0.trade', 'Ruwan Jayasinghe' === $this->worker1->name ? 'Carpentry' : 'Masonry & Concrete Works')
        );
    }

    /**
     * Test that trade is available on the attendance time-log form (MST-04 / ATT-01).
     */
    public function test_trade_is_available_on_attendance_time_log_form(): void
    {
        $response = $this->actingAs($this->admin)->get(route('attendance.index', [
            'date' => now()->toDateString(),
            'project_id' => $this->project->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Attendance')
            ->has('workers', 2)
            ->where('workers.0.trade.name', fn ($name) => in_array($name, ['Carpentry', 'Masonry & Concrete Works']))
            ->where('workers.1.trade.name', fn ($name) => in_array($name, ['Carpentry', 'Masonry & Concrete Works']))
        );
    }

    /**
     * Test submitting attendance records and verifying trade association is maintained.
     */
    public function test_bulk_attendance_submission_links_worker_and_trade(): void
    {
        $response = $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => now()->toDateString(),
            'project_id' => $this->project->id,
            'entries' => [
                [
                    'worker_id' => $this->worker1->id,
                    'attendance_state' => 'Present',
                    'hours' => 8.0,
                    'overtime_hours' => 2.0,
                    'notes' => 'Timber structural alignment',
                ],
                [
                    'worker_id' => $this->worker2->id,
                    'attendance_state' => 'Present',
                    'hours' => 8.0,
                    'overtime_hours' => 0.0,
                    'notes' => 'Foundation bricklaying',
                ],
            ],
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('work_logs', [
            'worker_id' => $this->worker1->id,
            'project_id' => $this->project->id,
            'hours' => 8.0,
            'overtime_hours' => 2.0,
        ]);

        $log = WorkLog::with('worker.trade')->where('worker_id', $this->worker1->id)->first();
        $this->assertNotNull($log);
        $this->assertEquals('Carpentry', $log->worker->trade->name);
    }

    /**
     * Test re-submitting attendance records updates existing records cleanly without duplicates (ATT-01).
     */
    public function test_bulk_attendance_resubmission_updates_existing_records_without_duplicates(): void
    {
        $workDate = now()->toDateString();

        // 1. First submission
        $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => $workDate,
            'project_id' => $this->project->id,
            'entries' => [
                [
                    'worker_id' => $this->worker1->id,
                    'attendance_state' => 'Present',
                    'hours' => 8.0,
                    'overtime_hours' => 0.0,
                    'notes' => 'Initial log',
                ],
            ],
        ])->assertSessionHas('success');

        $this->assertEquals(1, WorkLog::where('worker_id', $this->worker1->id)->whereDate('work_date', $workDate)->count());

        // 2. Re-submission with updated overtime and notes
        $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => $workDate,
            'project_id' => $this->project->id,
            'entries' => [
                [
                    'worker_id' => $this->worker1->id,
                    'attendance_state' => 'Present',
                    'hours' => 8.0,
                    'overtime_hours' => 3.5,
                    'notes' => 'Updated overtime log',
                ],
            ],
        ])->assertSessionHas('success');

        // Verify count remains exactly 1 and values are updated
        $logs = WorkLog::where('worker_id', $this->worker1->id)->whereDate('work_date', $workDate)->get();
        $this->assertCount(1, $logs);
        $this->assertEquals('3.50', (string)$logs->first()->overtime_hours);
        $this->assertEquals('Updated overtime log', $logs->first()->notes);
    }
}
