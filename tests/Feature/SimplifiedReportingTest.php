<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\User;
use App\Models\Vendor;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SimplifiedReportingTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $staff;
    private Project $projectA;
    private Project $projectB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->staff = User::factory()->create([
            'role' => 'staff',
            'status' => 'active',
        ]);

        $client = Client::create([
            'client_code' => 'CLI-RPT-01',
            'name' => 'Reporting Test Client',
            'status' => 'active',
        ]);

        $this->projectA = Project::create([
            'project_code' => 'PRJ-RPT-A',
            'client_id' => $client->id,
            'title' => 'Canary Wharf Fitout',
            'contract_amount' => 120000.00,
            'status' => 'Active',
            'priority' => 'High',
        ]);

        $this->projectB = Project::create([
            'project_code' => 'PRJ-RPT-B',
            'client_id' => $client->id,
            'title' => 'Mayfair Refurbishment',
            'contract_amount' => 60000.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);

        $vendor = Vendor::create([
            'vendor_code' => 'VND-RPT-01',
            'name' => 'Thames Timber Supplies',
            'status' => 'active',
        ]);

        $expenseIn = Expense::create([
            'expense_code' => 'EXP-RPT-001',
            'expense_date' => '2026-06-15',
            'vendor_id' => $vendor->id,
            'state' => 'Posted',
            'total_amount' => 1500.00,
            'tax_amount' => 250.00,
            'invoice_no' => 'INV-TIMBER-01',
            'created_by' => $this->admin->id,
        ]);

        ExpenseAllocation::create([
            'expense_id' => $expenseIn->id,
            'project_id' => $this->projectA->id,
            'is_overhead' => false,
            'description' => 'Structural timber delivery',
            'qty' => 10,
            'unit_price' => 125.00,
            'line_total' => 1250.00,
        ]);

        $expenseOut = Expense::create([
            'expense_code' => 'EXP-RPT-002',
            'expense_date' => '2026-08-20',
            'vendor_id' => $vendor->id,
            'state' => 'Posted',
            'total_amount' => 800.00,
            'tax_amount' => 0.00,
            'invoice_no' => 'INV-TIMBER-02',
            'created_by' => $this->admin->id,
        ]);

        ExpenseAllocation::create([
            'expense_id' => $expenseOut->id,
            'project_id' => $this->projectB->id,
            'is_overhead' => false,
            'description' => 'Site fencing panels',
            'qty' => 4,
            'unit_price' => 200.00,
            'line_total' => 800.00,
        ]);

        $worker = Worker::create([
            'worker_code' => 'WRK-RPT-01',
            'name' => 'Liam OConnor',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);

        WageRate::create([
            'worker_id' => $worker->id,
            'rate_type' => 'Daily',
            'rate_amount' => 150.00,
            'valid_from' => '2026-01-01',
        ]);

        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $this->projectA->id,
            'work_date' => '2026-06-10',
            'attendance_state' => 'Present',
            'days' => 1.0,
            'hours' => 8.0,
            'overtime_hours' => 2.0,
            'overtime_amount' => 45.00,
            'state' => 'Confirmed',
            'created_by' => $this->admin->id,
        ]);

        WorkLog::create([
            'worker_id' => $worker->id,
            'project_id' => $this->projectB->id,
            'work_date' => '2026-08-12',
            'attendance_state' => 'Half Day',
            'days' => 0.5,
            'hours' => 4.0,
            'overtime_hours' => 0.0,
            'overtime_amount' => 0.00,
            'state' => 'Confirmed',
            'created_by' => $this->admin->id,
        ]);

        $period = PayrollPeriod::create([
            'month' => 6,
            'year' => 2026,
            'start_date' => '2026-06-01',
            'end_date' => '2026-06-30',
            'status' => 'Locked',
            'total_gross' => 195.00,
            'total_deductions' => 0.00,
            'total_net' => 195.00,
        ]);

        PayrollEarning::create([
            'period_id' => $period->id,
            'worker_id' => $worker->id,
            'rate_type' => 'Daily',
            'rate_applied' => 150.00,
            'payable_days' => 1.0,
            'payable_hours' => 8.0,
            'base_pay' => 150.00,
            'overtime_pay' => 45.00,
            'bonus_pay' => 0.00,
            'deduction_amount' => 0.00,
            'gross_earning' => 195.00,
            'applied_advances' => 0.00,
            'payouts_settled' => 0.00,
            'net_payable' => 195.00,
        ]);

        $invoice = ClientInvoice::create([
            'project_id' => $this->projectA->id,
            'invoice_number' => 'CINV-RPT-001',
            'issue_date' => '2026-06-20',
            'due_date' => '2026-07-20',
            'amount' => 25000.00,
            'status' => 'Partially Paid',
        ]);

        ClientReceipt::create([
            'project_id' => $this->projectA->id,
            'invoice_id' => $invoice->id,
            'receipt_date' => '2026-06-25',
            'amount' => 10000.00,
            'method' => 'Bank Transfer',
            'reference' => 'BACS-RPT-001',
            'state' => 'Confirmed',
            'created_by' => $this->admin->id,
        ]);
    }

    public function test_unauthenticated_guest_is_redirected_from_reports_and_exports(): void
    {
        $this->get(route('reports.index'))->assertRedirect(route('login'));
        $this->get(route('reports.export', ['code' => 'R01']))->assertRedirect(route('login'));
        $this->get(route('reports.export-pdf', ['code' => 'R01']))->assertRedirect(route('login'));
    }

    public function test_all_twelve_reports_render_with_expected_contracts_for_admin_and_staff(): void
    {
        $codes = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10', 'R11', 'R12'];

        foreach ($codes as $code) {
            $this->actingAs($this->admin)
                ->get(route('reports.index', [
                    'code' => $code,
                    'project_id' => $this->projectA->id,
                    'start_date' => '2026-01-01',
                    'end_date' => '2026-12-31',
                ]))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Reports/Index')
                    ->where('reportCode', $code)
                    ->where('filters.code', $code)
                    ->where('filters.project_id', $this->projectA->id)
                    ->has('reportData.title')
                    ->has('reportData.columns')
                    ->has('reportData.rows')
                    ->has('projects', 2)
                );
        }

        // Staff role also retains authorized access to Report Centre
        $this->actingAs($this->staff)
            ->get(route('reports.index', ['code' => 'R01']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Reports/Index')
                ->where('reportCode', 'R01')
            );
    }

    public function test_r04_and_r07_respect_inclusive_date_range_and_project_filters(): void
    {
        // R04 filtered to June 2026 should return only EXP-RPT-001 (2026-06-15)
        $this->actingAs($this->admin)
            ->get(route('reports.index', [
                'code' => 'R04',
                'start_date' => '2026-06-01',
                'end_date' => '2026-06-30',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('reportCode', 'R04')
                ->has('reportData.rows', 1)
                ->where('reportData.rows.0.code', 'EXP-RPT-001')
            );

        // R07 filtered to projectA and June 2026 should return only the June 10 log
        $this->actingAs($this->admin)
            ->get(route('reports.index', [
                'code' => 'R07',
                'project_id' => $this->projectA->id,
                'start_date' => '2026-06-01',
                'end_date' => '2026-06-30',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('reportCode', 'R07')
                ->has('reportData.rows', 1)
                ->where('reportData.rows.0.project', 'PRJ-RPT-A')
            );
    }

    public function test_csv_and_pdf_exports_preserve_applied_filters_and_return_valid_files(): void
    {
        // CSV export for R04 filtered to June 2026
        $csvResponse = $this->actingAs($this->admin)
            ->get(route('reports.export', [
                'code' => 'R04',
                'start_date' => '2026-06-01',
                'end_date' => '2026-06-30',
            ]));

        $csvResponse->assertOk();
        $this->assertStringContainsString('text/csv', (string) $csvResponse->headers->get('content-type'));
        $csvContent = $csvResponse->streamedContent();
        $this->assertStringContainsString('EXP-RPT-001', $csvContent);
        $this->assertStringNotContainsString('EXP-RPT-002', $csvContent);

        // CSV export for R02 scoped to projectA
        $r02Csv = $this->actingAs($this->admin)
            ->get(route('reports.export', [
                'code' => 'R02',
                'project_id' => $this->projectA->id,
            ]));
        $r02Csv->assertOk();
        $this->assertStringContainsString('Metric', $r02Csv->streamedContent());

        // PDF export for R01 and R02
        foreach (['R01', 'R02', 'R04'] as $code) {
            $pdfResponse = $this->actingAs($this->admin)
                ->get(route('reports.export-pdf', [
                    'code' => $code,
                    'project_id' => $this->projectA->id,
                    'start_date' => '2026-06-01',
                    'end_date' => '2026-06-30',
                ]));

            $pdfResponse->assertOk();
            $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));
            $this->assertStringStartsWith('%PDF', $pdfResponse->getContent());
        }
    }
}
