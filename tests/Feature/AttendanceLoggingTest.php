<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AttendanceLoggingTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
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

        $this->worker1 = Worker::create([
            'worker_code' => 'WRK-001',
            'name' => 'Ruwan Jayasinghe',
            'status' => 'active',
        ]);

        $this->worker2 = Worker::create([
            'worker_code' => 'WRK-002',
            'name' => 'Kamal Gunaratne',
            'status' => 'active',
        ]);

        $client = Client::create([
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
            'planned_start_date' => now()->toDateString(),
        ]);
    }

    public function test_active_workers_are_available_on_worker_directory(): void
    {
        $response = $this->actingAs($this->admin)->get(route('workforce.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Index')
            ->has('workers.data', 2)
            ->where('workers.data.0.name', fn ($name) => in_array($name, ['Ruwan Jayasinghe', 'Kamal Gunaratne']))
        );
    }

    public function test_active_workers_are_available_on_attendance_form(): void
    {
        $response = $this->actingAs($this->admin)->get(route('attendance.index', [
            'date' => now()->toDateString(),
            'project_id' => $this->project->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Attendance')
            ->has('workers', 2)
        );
    }

    public function test_bulk_attendance_submission_records_work_logs(): void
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
    }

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

        $logs = WorkLog::where('worker_id', $this->worker1->id)->whereDate('work_date', $workDate)->get();
        $this->assertCount(1, $logs);
        $this->assertEquals('3.50', (string)$logs->first()->overtime_hours);
        $this->assertEquals('Updated overtime log', $logs->first()->notes);
    }
}
