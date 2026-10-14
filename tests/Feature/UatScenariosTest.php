<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\ExpenseSettlement;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\User;
use App\Models\Vendor;
use App\Models\Worker;
use App\Models\WorkLog;
use App\Services\PayrollCalculationService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UatScenariosTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $staff;
    protected Client $client;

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

        $this->client = Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Apex Developments PLC',
            'status' => 'active',
        ]);
    }

    /**
     * UAT-08: Partial Supplier Payment against Expense Bill
     */
    public function test_uat_08_partial_supplier_settlement(): void
    {
        $vendor = Vendor::create([
            'vendor_code' => 'VEN-001',
            'name' => 'Tokyo Supermix',
            'type' => 'supplier',
            'status' => 'active',
        ]);

        $expense = Expense::create([
            'expense_code' => 'EXP-2026-0001',
            'vendor_id' => $vendor->id,
            'voucher_number' => 'VOU-101',
            'expense_date' => '2026-10-05',
            'total_amount' => 100000.00,
            'state' => 'posted',
            'created_by' => $this->staff->id,
        ]);

        $response = $this->actingAs($this->staff)->post(route('expenses.settle', $expense->id), [
            'payment_date' => '2026-10-08',
            'amount' => 40000.00,
            'method' => 'Bank Transfer',
            'reference' => 'CHQ-554433',
        ]);

        $response->assertRedirect();

        $expense->refresh();
        $this->assertEquals(40000.00, $expense->settled_amount);
        $this->assertEquals(60000.00, $expense->outstanding_balance);
        $this->assertEquals('Partially Paid', $expense->payment_status);
        $this->assertDatabaseHas('expense_settlements', [
            'expense_id' => $expense->id,
            'amount' => 40000.00,
            'reference' => 'CHQ-554433',
        ]);
    }

    /**
     * UAT-10: Client Milestone Invoicing & Partial Receipt Settlement
     */
    public function test_uat_10_client_invoicing_and_receipt_settlement(): void
    {
        $project = Project::create([
            'project_code' => 'PRJ-2026-001',
            'title' => 'Commercial Tower A',
            'client_id' => $this->client->id,
            'contract_amount' => 5000000.00,
            'start_date' => '2026-10-01',
            'status' => 'Active',
            'created_by' => $this->staff->id,
        ]);

        $invoice = ClientInvoice::create([
            'project_id' => $project->id,
            'invoice_number' => 'INV-00001',
            'issue_date' => '2026-10-05',
            'amount' => 1500000.00,
            'status' => 'Sent',
        ]);

        $this->assertEquals(1500000.00, $invoice->balance_due);

        // Record partial receipt of 500,000 LKR
        $response = $this->actingAs($this->staff)->post(route('finance.receipts.store'), [
            'project_id' => $project->id,
            'invoice_id' => $invoice->id,
            'receipt_date' => '2026-10-10',
            'amount' => 500000.00,
            'method' => 'Bank Transfer',
            'reference' => 'SLIPS-008877',
        ]);

        $response->assertRedirect();

        $invoice->refresh();
        $this->assertEquals(500000.00, $invoice->paid_amount);
        $this->assertEquals(1000000.00, $invoice->balance_due);
        $this->assertEquals('Partially Paid', $invoice->status);
    }

    /**
     * UAT-11: Voiding a Receipt Reverses Invoice Paid Amount and Retains Audit Trail
     */
    public function test_uat_11_voiding_receipt_reverses_invoice_balance(): void
    {
        $project = Project::create([
            'project_code' => 'PRJ-2026-002',
            'title' => 'Residential Villa',
            'client_id' => $this->client->id,
            'contract_amount' => 2000000.00,
            'start_date' => '2026-10-01',
            'status' => 'Active',
            'created_by' => $this->staff->id,
        ]);

        $invoice = ClientInvoice::create([
            'project_id' => $project->id,
            'invoice_number' => 'INV-00002',
            'issue_date' => '2026-10-05',
            'amount' => 500000.00,
            'status' => 'Sent',
        ]);

        $this->actingAs($this->staff)->post(route('finance.receipts.store'), [
            'project_id' => $project->id,
            'invoice_id' => $invoice->id,
            'receipt_date' => '2026-10-08',
            'amount' => 500000.00,
            'method' => 'Cheque',
            'reference' => 'CHQ-9911',
        ]);

        $receipt = ClientReceipt::latest()->first();

        $this->assertEquals('Paid', $invoice->fresh()->status);
        $this->assertEquals(0.00, $invoice->fresh()->balance_due);

        // Void the receipt due to bounced cheque
        $response = $this->actingAs($this->staff)->post(route('finance.receipts.void', $receipt->id), [
            'void_reason' => 'Cheque returned by bank with drawer signature mismatch',
        ]);

        $response->assertRedirect();

        $receipt->refresh();
        $this->assertEquals('Voided', $receipt->state);

        // Verify invoice balance is restored
        $invoice->refresh();
        $this->assertEquals(0.00, $invoice->paid_amount);
        $this->assertEquals(500000.00, $invoice->balance_due);
        $this->assertEquals('Sent', $invoice->status);
    }

    /**
     * UAT-12: Full Project Financial Statement (R02) generation
     */
    public function test_uat_12_r02_project_financial_statement(): void
    {
        $project = Project::create([
            'project_code' => 'PRJ-2026-003',
            'title' => 'Warehouse Facility',
            'client_id' => $this->client->id,
            'contract_amount' => 1000000.00,
            'start_date' => '2026-10-01',
            'status' => 'Active',
            'created_by' => $this->staff->id,
        ]);

        $response = $this->actingAs($this->staff)->get(route('reports.index', [
            'code' => 'R02',
            'project_id' => $project->id,
        ]));

        $response->assertOk();
    }

    /**
     * UAT-13: PDF Payslip Generation for individual worker with advance deduction
     */
    public function test_uat_13_pdf_payslip_generation(): void
    {
        $period = PayrollPeriod::create([
            'period_name' => 'October 2026',
            'month' => 10,
            'year' => 2026,
            'status' => 'Open',
        ]);

        $worker = Worker::create([
            'worker_code' => 'WRK-001',
            'name' => 'Ruwan Perera',
            'wage_type' => 'daily',
            'default_rate' => 3000.00,
            'status' => 'active',
        ]);

        $earning = PayrollEarning::create([
            'period_id' => $period->id,
            'worker_id' => $worker->id,
            'gross_earning' => 65625.00,
            'applied_advances' => 10000.00,
            'net_payable' => 55625.00,
            'payouts_settled' => 0.00,
        ]);

        $response = $this->actingAs($this->staff)->get(route('payroll.payslip', $earning->id));

        $response->assertOk();
        $this->assertEquals('application/pdf', $response->headers->get('content-type'));
    }

    /**
     * UAT-14: Attempting to modify locked period returns error
     */
    public function test_uat_14_cannot_modify_locked_period(): void
    {
        $period = PayrollPeriod::create([
            'period_name' => 'September 2026',
            'month' => 9,
            'year' => 2026,
            'status' => 'Locked',
            'locked_at' => now(),
            'locked_by' => $this->admin->id,
        ]);

        $service = app(PayrollCalculationService::class);

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Cannot recalculate locked payroll period');

        $service->calculateMonthlyRun(9, 2026);
    }
}
