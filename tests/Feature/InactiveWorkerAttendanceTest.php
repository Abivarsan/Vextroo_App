<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\Trade;
use App\Models\User;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InactiveWorkerAttendanceTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Project $project;
    protected Worker $activeWorker;
    protected Worker $inactiveWorker;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'admin',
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
            'start_date' => now()->toDateString(),
        ]);

        $trade = Trade::create([
            'name' => 'Carpentry',
            'status' => 'active',
        ]);

        $this->activeWorker = Worker::create([
            'worker_code' => 'WRK-001',
            'name' => 'Sunil Bandara',
            'trade_id' => $trade->id,
            'status' => 'active',
        ]);

        $this->inactiveWorker = Worker::create([
            'worker_code' => 'WRK-002',
            'name' => 'Ruwan Jayasinghe',
            'trade_id' => $trade->id,
            'status' => 'active', // start as active
        ]);
    }

    /**
     * Test deactivating worker and verifying status changes to inactive.
     */
    public function test_worker_can_be_deactivated(): void
    {
        $response = $this->actingAs($this->admin)->post(route('workforce.status', $this->inactiveWorker));

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('workers', [
            'id' => $this->inactiveWorker->id,
            'status' => 'inactive',
        ]);
    }

    /**
     * Test that inactive worker is excluded from active attendance matrix (MST-05 / Test Case 3.2).
     */
    public function test_inactive_worker_is_hidden_from_active_attendance_matrix(): void
    {
        // Deactivate Ruwan Jayasinghe
        $this->inactiveWorker->update(['status' => 'inactive']);

        $response = $this->actingAs($this->admin)->get(route('attendance.index', [
            'date' => now()->toDateString(),
            'project_id' => $this->project->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Attendance')
            // Only 1 worker should be in the active logging grid (Sunil Bandara)
            ->has('workers', 1)
            ->where('workers.0.id', $this->activeWorker->id)
            ->where('workers.0.name', 'Sunil Bandara')
        );
    }

    /**
     * Test that historical attendance logs of deactivated worker remain readable.
     */
    public function test_historical_work_logs_of_deactivated_worker_remain_readable(): void
    {
        // Record a past work log for Ruwan Jayasinghe while active
        $pastDate = now()->subDays(2)->toDateString();
        $log = WorkLog::create([
            'worker_id' => $this->inactiveWorker->id,
            'project_id' => $this->project->id,
            'work_date' => $pastDate,
            'hours' => 8.0,
            'days' => 1.0,
            'attendance_state' => 'Present',
            'state' => 'Confirmed',
        ]);

        // Now deactivate Ruwan
        $this->inactiveWorker->update(['status' => 'inactive']);

        // Check attendance for that past date
        $response = $this->actingAs($this->admin)->get(route('attendance.index', [
            'date' => $pastDate,
            'project_id' => $this->project->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Workforce/Attendance')
            // Existing logs for that past date should include the deactivated worker's historical record
            ->has('existingLogs', 1)
            ->where('existingLogs.0.worker.name', 'Ruwan Jayasinghe')
            ->where('existingLogs.0.hours', '8.00')
        );
    }
}
