<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\User;
use App\Models\WageAdvance;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GuidedPayrollTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Project $projectA;
    private Project $projectB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $client = Client::create([
            'client_code' => 'CLI-PAY-01',
            'name' => 'Payroll Test Client',
            'status' => 'active',
        ]);

        $this->projectA = Project::create([
            'project_code' => 'PRJ-PAY-A',
            'client_id' => $client->id,
            'title' => 'Site Alpha',
            'contract_amount' => 100000,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);

        $this->projectB = Project::create([
            'project_code' => 'PRJ-PAY-B',
            'client_id' => $client->id,
            'title' => 'Site Beta',
            'contract_amount' => 50000,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);
    }

    public function test_unauthenticated_user_cannot_access_or_mutate_payroll(): void
    {
        $this->get(route('payroll.index'))->assertRedirect(route('login'));
        $this->post(route('payroll.calculate'), ['month' => 12, 'year' => 2026])
            ->assertRedirect(route('login'));
    }

    public function test_payroll_calculation_lock_settle_and_payslip_preserve_exact_formulas(): void
    {
        // Daily worker: £100/day, 1 Full Day + 1 Half Day + 1 Absent + £30 OT + £50 Advance
        $dailyWorker = Worker::create([
            'worker_code' => 'WRK-D1',
            'name' => 'Daily Operative',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);
        WageRate::create([
            'worker_id' => $dailyWorker->id,
            'rate_type' => 'Daily',
            'rate_amount' => 100.00,
            'valid_from' => '2026-01-01',
        ]);

        WorkLog::create([
            'worker_id' => $dailyWorker->id,
            'project_id' => $this->projectA->id,
            'work_date' => '2026-11-02',
            'attendance_state' => 'Present',
            'days' => 1.0,
            'hours' => 8.0,
            'overtime_hours' => 2.0,
            'overtime_amount' => 30.00,
            'state' => 'Confirmed',
            'created_by' => $this->user->id,
        ]);
        WorkLog::create([
            'worker_id' => $dailyWorker->id,
            'project_id' => $this->projectB->id,
            'work_date' => '2026-11-03',
            'attendance_state' => 'Half Day',
            'days' => 0.5,
            'hours' => 4.0,
            'overtime_hours' => 0.0,
            'overtime_amount' => 0.00,
            'state' => 'Confirmed',
            'created_by' => $this->user->id,
        ]);
        WorkLog::create([
            'worker_id' => $dailyWorker->id,
            'project_id' => $this->projectA->id,
            'work_date' => '2026-11-04',
            'attendance_state' => 'Absent',
            'days' => 0.0,
            'hours' => 0.0,
            'overtime_hours' => 0.0,
            'overtime_amount' => 0.00,
            'state' => 'Confirmed',
            'created_by' => $this->user->id,
        ]);

        WageAdvance::create([
            'worker_id' => $dailyWorker->id,
            'advance_date' => '2026-11-01',
            'amount' => 50.00,
            'applied_amount' => 0.00,
            'state' => 'Pending',
            'created_by' => $this->user->id,
        ]);

        // Hourly worker: £20/hr * 8h = £160
        $hourlyWorker = Worker::create([
            'worker_code' => 'WRK-H1',
            'name' => 'Hourly Sparky',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);
        WageRate::create([
            'worker_id' => $hourlyWorker->id,
            'rate_type' => 'Hourly',
            'rate_amount' => 20.00,
            'valid_from' => '2026-01-01',
        ]);
        WorkLog::create([
            'worker_id' => $hourlyWorker->id,
            'project_id' => $this->projectA->id,
            'work_date' => '2026-11-02',
            'attendance_state' => 'Present',
            'days' => 1.0,
            'hours' => 8.0,
            'overtime_hours' => 0.0,
            'overtime_amount' => 0.00,
            'state' => 'Confirmed',
            'created_by' => $this->user->id,
        ]);

        // Monthly worker: £2000/month
        $monthlyWorker = Worker::create([
            'worker_code' => 'WRK-M1',
            'name' => 'Monthly Site Lead',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);
        WageRate::create([
            'worker_id' => $monthlyWorker->id,
            'rate_type' => 'Monthly',
            'rate_amount' => 2000.00,
            'valid_from' => '2026-01-01',
        ]);

        // Stage 1 & 2: Calculate Nov 2026
        $calcResp = $this->actingAs($this->user)->post(route('payroll.calculate'), [
            'month' => 11,
            'year' => 2026,
        ]);

        $period = PayrollPeriod::where('month', 11)->where('year', 2026)->firstOrFail();
        $calcResp->assertRedirect(route('payroll.show', $period->id));

        // Verify Payroll/Show Inertia props & baseline math
        // Daily: base 150 + OT 30 = 180 gross - 50 advance = 130 net
        // Hourly: base 160 = 160 gross = 160 net
        // Monthly: base 2000 = 2000 gross = 2000 net
        // Totals: Gross 2340, Advances 50, Net 2290
        $this->actingAs($this->user)
            ->get(route('payroll.show', $period->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Payroll/Show')
                ->where('period.status', 'Open')
                ->where('period.total_gross', 2340)
                ->where('period.total_advances', 50)
                ->where('period.total_net', 2290)
                ->has('earnings', 3)
            );

        // Stage 4: Lock period
        $this->actingAs($this->user)
            ->post(route('payroll.lock', $period->id))
            ->assertRedirect();

        $this->assertEquals('Locked', $period->fresh()->status);

        // Recalculation must be blocked after locking
        $this->actingAs($this->user)
            ->post(route('payroll.calculate'), ['month' => 11, 'year' => 2026])
            ->assertSessionHas('error');

        // Stage 5: Record payout settlement
        $dailyEarning = PayrollEarning::where('period_id', $period->id)
            ->where('worker_id', $dailyWorker->id)
            ->firstOrFail();

        $this->actingAs($this->user)
            ->post(route('payroll.settle', $period->id), [
                'worker_id' => $dailyWorker->id,
                'payment_date' => '2026-11-30',
                'amount' => 130.00,
                'method' => 'Bank Transfer',
                'reference' => 'BACS-001',
            ])
            ->assertRedirect();

        $this->assertEquals(130.00, (float) $dailyEarning->fresh()->payouts_settled);

        // Payslip PDF download returns 200
        $payslipResp = $this->actingAs($this->user)
            ->get(route('payroll.payslip', $dailyEarning->id));
        $payslipResp->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $payslipResp->headers->get('content-type'));
    }
}
