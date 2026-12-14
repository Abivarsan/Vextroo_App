<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\SystemSetting;
use App\Models\User;
use App\Models\Vendor;
use App\Models\WageRate;
use App\Models\Worker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class Phase09IntegratedAuditTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $staff;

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

        SystemSetting::updateOrCreate(
            ['key' => 'standard_hours_per_day'],
            ['value' => '8']
        );
        SystemSetting::updateOrCreate(
            ['key' => 'overtime_multiplier'],
            ['value' => '1.5']
        );
    }

    /**
     * Workflow A: Full End-to-End Project Lifecycle & Financial / Payroll Reconciliation
     */
    public function test_workflow_a_full_project_lifecycle_and_financial_reconciliation(): void
    {
        Storage::fake('public');

        // 1. Create Client
        $this->actingAs($this->admin)->post(route('masters.clients.store'), [
            'client_code' => 'CLI-P09-01',
            'name' => 'Audit Client Ltd',
            'organization' => 'Audit Holdings',
            'phone' => '+44 20 7946 0001',
            'email' => 'audit@client.test',
        ])->assertRedirect();

        $client = Client::where('name', 'Audit Client Ltd')->firstOrFail();

        // 2. Register Worker + Daily Rate (£120/day)
        $this->actingAs($this->admin)->post(route('workforce.store'), [
            'worker_code' => 'WRK-P09-01',
            'name' => 'Audit Operative One',
            'contact' => '+44 7700 900111',
            'join_date' => '2026-01-01',
            'rate_type' => 'Daily',
            'rate_amount' => 120.00,
        ])->assertRedirect();

        $worker = Worker::where('name', 'Audit Operative One')->firstOrFail();

        // 3. Create Project (£100,000) with Worker Assignment
        $this->actingAs($this->admin)->post(route('projects.store'), [
            'project_code' => 'PRJ-P09-A',
            'client_id' => $client->id,
            'title' => 'Phase 09 Audit Tower',
            'contract_amount' => 100000.00,
            'status' => 'Active',
            'priority' => 'High',
            'workers' => [
                [
                    'mode' => 'existing',
                    'worker_id' => $worker->id,
                    'name' => '',
                    'rate_type' => 'Daily',
                    'rate_amount' => 120.00,
                ],
            ],
        ])->assertRedirect();

        $project = Project::where('project_code', 'PRJ-P09-A')->firstOrFail();

        // 4. Add Approved Variation (£20,000 -> RCV = £120,000)
        $this->actingAs($this->admin)->post(route('projects.variations.store', $project), [
            'description' => 'Roof Steel Strengthening',
            'variation_amount' => 20000.00,
            'state' => 'Approved',
        ])->assertRedirect();

        // 5. Register Vendor & Create Multi-line Taxable Expense + Synthetic Receipt
        $vendor = Vendor::create([
            'vendor_code' => 'VND-P09-1',
            'name' => 'Audit Timber Co',
            'type' => 'supplier',
            'status' => 'active',
        ]);

        $receiptFile = UploadedFile::fake()->image('receipt-p09.jpg', 400, 400);

        $this->actingAs($this->admin)->post(route('expenses.store'), [
            'expense_code' => 'EXP-P09-001',
            'expense_date' => '2026-10-05',
            'vendor_id' => $vendor->id,
            'state' => 'Posted',
            'tax_amount' => 300.00,
            'invoice_no' => 'INV-AUD-101',
            'receipt' => $receiptFile,
            'lines' => [
                [
                    'project_id' => $project->id,
                    'is_overhead' => false,
                    'description' => 'Structural steel beams',
                    'quantity' => 2,
                    'unit_price' => 500.00,
                ],
                [
                    'project_id' => $project->id,
                    'is_overhead' => false,
                    'description' => 'Site concrete mix',
                    'quantity' => 5,
                    'unit_price' => 100.00,
                ],
            ],
        ])->assertRedirect();

        $expense = Expense::where('expense_code', 'EXP-P09-001')->firstOrFail();
        $this->assertEquals(1800.00, (float) $expense->total_amount);

        // 6. Settle Partial Expense (£600 paid, £1,200 outstanding)
        $this->actingAs($this->admin)->post(route('expenses.settle', $expense), [
            'payment_date' => '2026-10-06',
            'amount' => 600.00,
            'method' => 'Bank Transfer',
            'reference' => 'BACS-EXP-01',
        ])->assertRedirect();

        $expense->refresh();
        $this->assertEquals(600.00, (float) $expense->settled_amount);
        $this->assertEquals(1200.00, (float) $expense->outstanding_balance);

        // 7. Record Multi-Date Attendance (Day 1: Present 8h + 2h OT; Day 2: Half Day 4h)
        $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => '2026-10-07',
            'project_id' => $project->id,
            'entries' => [
                [
                    'worker_id' => $worker->id,
                    'attendance_state' => 'Present',
                    'hours' => 8.0,
                    'overtime_hours' => 2.0,
                    'notes' => 'Foundation pour',
                ],
            ],
        ])->assertRedirect();

        $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => '2026-10-08',
            'project_id' => $project->id,
            'entries' => [
                [
                    'worker_id' => $worker->id,
                    'attendance_state' => 'Half Day',
                    'hours' => 4.0,
                    'overtime_hours' => 0.0,
                    'notes' => 'Half shift inspection',
                ],
            ],
        ])->assertRedirect();

        // 8. Record Salary Advance (£50)
        $this->actingAs($this->admin)->post(route('advances.store'), [
            'worker_id' => $worker->id,
            'advance_date' => '2026-10-10',
            'amount' => 50.00,
            'notes' => 'Mid-month advance',
        ])->assertRedirect();

        // 9. Calculate, Lock, and Settle Payroll for October 2026
        $this->actingAs($this->admin)->post(route('payroll.calculate'), [
            'month' => 10,
            'year' => 2026,
        ])->assertRedirect();

        $period = PayrollPeriod::where('month', 10)->where('year', 2026)->firstOrFail();
        $earning = PayrollEarning::where('period_id', $period->id)->where('worker_id', $worker->id)->firstOrFail();

        // Daily rate £120/day: 1.5 days base = £180.00; hourly = 120/8 = £15/hr; OT = 2h * 15 * 1.5 = £45.00
        // Gross = £225.00, Advance = £50.00, Net = £175.00
        $this->assertEquals(180.00, (float) $earning->base_pay);
        $this->assertEquals(45.00, (float) $earning->overtime_pay);
        $this->assertEquals(225.00, (float) $earning->gross_earning);
        $this->assertEquals(50.00, (float) $earning->applied_advances);
        $this->assertEquals(175.00, (float) $earning->net_payable);

        $this->actingAs($this->admin)->post(route('payroll.lock', $period))->assertRedirect();
        $period->refresh();
        $this->assertEquals('Locked', $period->status);

        $this->actingAs($this->admin)->post(route('payroll.settle', $period), [
            'earning_id' => $earning->id,
            'payment_date' => '2026-10-31',
            'amount' => 175.00,
            'method' => 'Bank Transfer',
            'reference' => 'PAY-OCT-01',
        ])->assertRedirect();

        // Payslip PDF returns valid %PDF
        $payslip = $this->actingAs($this->admin)->get(route('payroll.payslip', $earning));
        $payslip->assertOk();
        $this->assertStringStartsWith('%PDF', $payslip->getContent());

        // 10. Create Project Task
        $this->actingAs($this->admin)->post(route('projects.tasks.store', $project), [
            'title' => 'Complete Steel Signoff',
            'status' => 'Completed',
            'progress' => 100,
        ])->assertRedirect();

        // 11. Raise Client Invoice (£30,000) + Partial (£10,000) & Final (£20,000) Receipts
        $this->actingAs($this->admin)->post(route('finance.invoices.store'), [
            'project_id' => $project->id,
            'invoice_number' => 'CINV-P09-01',
            'issue_date' => '2026-10-15',
            'due_date' => '2026-11-15',
            'amount' => 30000.00,
        ])->assertRedirect();

        $invoice = ClientInvoice::where('invoice_number', 'CINV-P09-01')->firstOrFail();

        $this->actingAs($this->admin)->post(route('finance.receipts.store'), [
            'project_id' => $project->id,
            'invoice_id' => $invoice->id,
            'receipt_date' => '2026-10-20',
            'amount' => 10000.00,
            'method' => 'Bank Transfer',
            'reference' => 'CR-P09-1',
        ])->assertRedirect();

        $this->actingAs($this->admin)->post(route('finance.receipts.store'), [
            'project_id' => $project->id,
            'invoice_id' => $invoice->id,
            'receipt_date' => '2026-10-25',
            'amount' => 20000.00,
            'method' => 'Bank Transfer',
            'reference' => 'CR-P09-2',
        ])->assertRedirect();

        // 12. Verify R02 Project Financial Statement Reconciliation + CSV & PDF Exports
        $this->actingAs($this->admin)
            ->get(route('reports.index', ['code' => 'R02', 'project_id' => $project->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('reportCode', 'R02')
                ->has('reportData.rows', 10)
                ->where('reportData.rows.0.value', '100,000.00') // Original Contract
                ->where('reportData.rows.1.value', '20,000.00')  // Approved Variations
                ->where('reportData.rows.2.value', '120,000.00') // Revised Contract Value
                ->where('reportData.rows.8.value', '30,000.00')  // Client Receipts Received
                ->where('reportData.rows.9.value', '90,000.00')  // Client Contract Balance Due
            );

        $csv = $this->actingAs($this->admin)
            ->get(route('reports.export', ['code' => 'R02', 'project_id' => $project->id]));
        $csv->assertOk();
        $this->assertStringContainsString('120,000.00', $csv->streamedContent());

        $pdf = $this->actingAs($this->admin)
            ->get(route('reports.export-pdf', ['code' => 'R02', 'project_id' => $project->id]));
        $pdf->assertOk();
        $this->assertStringStartsWith('%PDF', $pdf->getContent());
    }

    /**
     * Workflow B: Multi-Project Isolation with Shared Worker & Vendor
     */
    public function test_workflow_b_multi_project_isolation(): void
    {
        $client = Client::create(['client_code' => 'CLI-ISO-1', 'name' => 'Iso Client', 'status' => 'active']);
        $projectA = Project::create([
            'project_code' => 'PRJ-ISO-A',
            'client_id' => $client->id,
            'title' => 'Project Alpha',
            'contract_amount' => 50000.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);
        $projectB = Project::create([
            'project_code' => 'PRJ-ISO-B',
            'client_id' => $client->id,
            'title' => 'Project Beta',
            'contract_amount' => 75000.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);
        $vendor = Vendor::create(['vendor_code' => 'VND-ISO-1', 'name' => 'Shared Vendor', 'status' => 'active']);
        $worker = Worker::create(['worker_code' => 'WRK-ISO-1', 'name' => 'Shared Worker', 'status' => 'active', 'join_date' => '2026-01-01']);
        WageRate::create(['worker_id' => $worker->id, 'rate_type' => 'Daily', 'rate_amount' => 100.00, 'valid_from' => '2026-01-01']);

        // Record expense & attendance strictly on Project A
        $this->actingAs($this->admin)->post(route('expenses.store'), [
            'expense_code' => 'EXP-ISO-A',
            'expense_date' => '2026-09-10',
            'vendor_id' => $vendor->id,
            'state' => 'Posted',
            'lines' => [
                ['project_id' => $projectA->id, 'is_overhead' => false, 'description' => 'Alpha Timber', 'quantity' => 1, 'unit_price' => 2500.00],
            ],
        ])->assertRedirect();

        $this->actingAs($this->admin)->post(route('attendance.bulk'), [
            'work_date' => '2026-09-10',
            'project_id' => $projectA->id,
            'entries' => [
                ['worker_id' => $worker->id, 'attendance_state' => 'Present', 'hours' => 8.0, 'overtime_hours' => 0.0],
            ],
        ])->assertRedirect();

        // Project B Financial Statement (R02) must show £0.00 costs (zero leakage from Project A)
        $this->actingAs($this->admin)
            ->get(route('reports.index', ['code' => 'R02', 'project_id' => $projectB->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('reportData.rows.3.value', '0.00') // Posted Non-Labour Expenses
                ->where('reportData.rows.4.value', '0.00') // Earned Labour Wages
            );

        // R07 scoped to Project B must return 0 attendance rows
        $this->actingAs($this->admin)
            ->get(route('reports.index', [
                'code' => 'R07',
                'project_id' => $projectB->id,
                'start_date' => '2026-09-01',
                'end_date' => '2026-09-30',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('reportData.rows', 0));
    }

    /**
     * Workflow C: Failure, Validation & RBAC Authorization Matrix
     */
    public function test_workflow_c_validation_failures_and_rbac_matrix(): void
    {
        $client = Client::create(['client_code' => 'CLI-FAIL-1', 'name' => 'Fail Client', 'status' => 'active']);
        Project::create([
            'project_code' => 'PRJ-DUP-01',
            'client_id' => $client->id,
            'title' => 'Existing Project',
            'contract_amount' => 10000.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);

        // 1. Duplicate project code rejected cleanly without creating second record
        $this->actingAs($this->admin)->post(route('projects.store'), [
            'project_code' => 'PRJ-DUP-01',
            'client_id' => $client->id,
            'title' => 'Duplicate Project',
            'contract_amount' => 15000.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ])->assertSessionHasErrors('project_code');
        $this->assertEquals(1, Project::where('project_code', 'PRJ-DUP-01')->count());

        // 2. Invalid negative contract amount rejected
        $this->actingAs($this->admin)->post(route('projects.store'), [
            'project_code' => 'PRJ-NEG-01',
            'client_id' => $client->id,
            'title' => 'Negative Contract',
            'contract_amount' => -500.00,
            'status' => 'Active',
            'priority' => 'Medium',
        ])->assertSessionHasErrors('contract_amount');
        $this->assertEquals(0, Project::where('project_code', 'PRJ-NEG-01')->count());

        // 3. Guest redirected from all protected modules
        auth()->logout();
        foreach (['dashboard', 'projects.index', 'expenses.index', 'attendance.index', 'payroll.index', 'reports.index', 'users.index', 'settings.index'] as $r) {
            $this->get(route($r))->assertRedirect(route('login'));
        }

        // 4. Staff role blocked (403) from admin-only user management endpoints
        $this->actingAs($this->staff)->get(route('users.index'))->assertForbidden();
        $this->actingAs($this->staff)->post(route('users.store'), [
            'name' => 'Unauthorized',
            'username' => 'unauth',
            'email' => 'unauth@test.local',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'role' => 'admin',
        ])->assertForbidden();

        // 5. Staff retains operational access
        foreach (['dashboard', 'projects.index', 'expenses.index', 'attendance.index', 'payroll.index', 'reports.index'] as $r) {
            $this->actingAs($this->staff)->get(route($r))->assertOk();
        }
    }
}
