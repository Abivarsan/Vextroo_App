<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\WageAdvance;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use App\Services\PayrollCalculationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class PayrollCalculationTest extends TestCase
{
    use RefreshDatabase;

    protected PayrollCalculationService $payrollService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        $this->payrollService = new PayrollCalculationService();
    }

    /**
     * UAT-04: Daily rate split.
     * One worker earns LKR 6,000 for a day with 4h Project A and 4h Project B;
     * project allocation LKR 3,000 each; worker earns 6,000 once.
     */
    public function test_daily_rate_split_across_two_projects(): void
    {
        $client = Client::create(['client_code' => 'CLI-010', 'name' => 'Client A']);
        $projectA = Project::create(['project_code' => 'PRJ-A', 'client_id' => $client->id, 'title' => 'Project A']);
        $projectB = Project::create(['project_code' => 'PRJ-B', 'client_id' => $client->id, 'title' => 'Project B']);

        $worker = Worker::create(['worker_code' => 'WRK-DAILY-1', 'name' => 'Sunil']);
        WageRate::create([
            'worker_id' => $worker->id,
            'rate_type' => 'Daily',
            'rate_amount' => 6000.00,
            'valid_from' => '2026-10-01',
        ]);

        // Work 4h on Project A, 4h on Project B on same day
        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $projectA->id,
            'work_date' => '2026-10-05',
            'hours' => 4.00,
            'days' => 0.50,
            'attendance_state' => 'Present',
            'state' => 'Confirmed',
        ]);
        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $projectB->id,
            'work_date' => '2026-10-05',
            'hours' => 4.00,
            'days' => 0.50,
            'attendance_state' => 'Present',
            'state' => 'Confirmed',
        ]);

        $period = $this->payrollService->calculateMonthlyRun(10, 2026);
        $earning = $period->earnings()->where('worker_id', $worker->id)->first();

        // Worker earns LKR 6,000 once
        $this->assertEquals(6000.00, (float)$earning->gross_earning);
        $this->assertEquals(6000.00, (float)$earning->net_payable);

        // Project A receives 3,000 and Project B receives 3,000
        $allocA = $earning->allocations()->where('project_id', $projectA->id)->first();
        $allocB = $earning->allocations()->where('project_id', $projectB->id)->first();

        $this->assertEquals(3000.00, (float)$allocA->allocated_amount);
        $this->assertEquals(3000.00, (float)$allocB->allocated_amount);
    }

    /**
     * UAT-05: Monthly rate split.
     * LKR 90,000 salaried worker with 60/40 confirmed work split allocates LKR 54,000/LKR 36,000.
     */
    public function test_monthly_rate_split_across_two_projects(): void
    {
        $client = Client::create(['client_code' => 'CLI-011', 'name' => 'Client B']);
        $projectA = Project::create(['project_code' => 'PRJ-M1', 'client_id' => $client->id, 'title' => 'Site 1']);
        $projectB = Project::create(['project_code' => 'PRJ-M2', 'client_id' => $client->id, 'title' => 'Site 2']);

        $worker = Worker::create(['worker_code' => 'WRK-MONTHLY-1', 'name' => 'Kamal']);
        WageRate::create([
            'worker_id' => $worker->id,
            'rate_type' => 'Monthly',
            'rate_amount' => 90000.00,
            'valid_from' => '2026-10-01',
        ]);

        // 60 hours on Site 1, 40 hours on Site 2
        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $projectA->id,
            'work_date' => '2026-10-10',
            'hours' => 60.00,
            'state' => 'Confirmed',
        ]);
        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $projectB->id,
            'work_date' => '2026-10-20',
            'hours' => 40.00,
            'state' => 'Confirmed',
        ]);

        $period = $this->payrollService->calculateMonthlyRun(10, 2026);
        $earning = $period->earnings()->where('worker_id', $worker->id)->first();

        $this->assertEquals(90000.00, (float)$earning->gross_earning);

        $allocA = $earning->allocations()->where('project_id', $projectA->id)->first();
        $allocB = $earning->allocations()->where('project_id', $projectB->id)->first();

        $this->assertEquals(54000.00, (float)$allocA->allocated_amount);
        $this->assertEquals(36000.00, (float)$allocB->allocated_amount);
    }

    /**
     * UAT-06: Wage advance.
     * LKR 50,000 gross wages and LKR 10,000 advance produces LKR 40,000 payable;
     * wage cost remains LKR 50,000.
     */
    public function test_wage_advance_deduction_without_cost_duplication(): void
    {
        $client = Client::create(['client_code' => 'CLI-012', 'name' => 'Client C']);
        $project = Project::create(['project_code' => 'PRJ-ADV', 'client_id' => $client->id, 'title' => 'Site Adv']);

        $worker = Worker::create(['worker_code' => 'WRK-ADV-1', 'name' => 'Ruwan']);
        WageRate::create([
            'worker_id' => $worker->id,
            'rate_type' => 'Daily',
            'rate_amount' => 50000.00,
            'valid_from' => '2026-10-01',
        ]);

        // Record a wage advance of LKR 10,000
        WageAdvance::create([
            'worker_id' => $worker->id,
            'advance_date' => '2026-10-02',
            'amount' => 10000.00,
            'state' => 'Pending',
        ]);

        // Work log producing LKR 50,000
        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $project->id,
            'work_date' => '2026-10-15',
            'hours' => 8.00,
            'days' => 1.00,
            'state' => 'Confirmed',
        ]);

        $period = $this->payrollService->calculateMonthlyRun(10, 2026);
        $earning = $period->earnings()->where('worker_id', $worker->id)->first();

        // Gross wages = 50,000; Applied advance = 10,000; Net payable = 40,000
        $this->assertEquals(50000.00, (float)$earning->gross_earning);
        $this->assertEquals(10000.00, (float)$earning->applied_advances);
        $this->assertEquals(40000.00, (float)$earning->net_payable);

        // Project labour cost remains full LKR 50,000
        $this->assertEquals(50000.00, $project->fresh()->earned_labour_cost);
    }

    /**
     * UAT-09: Payroll lock prevents silent recalculation.
     */
    public function test_locked_payroll_cannot_be_silently_recalculated(): void
    {
        $period = PayrollPeriod::create(['month' => 9, 'year' => 2026, 'status' => 'Locked']);

        $this->expectException(InvalidArgumentException::class);
        $this->payrollService->calculateMonthlyRun(9, 2026);
    }
}
