<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\ExpenseSettlement;
use App\Models\PayrollAllocation;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\ProjectVariation;
use App\Models\User;
use App\Models\Worker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinancialFormulasTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    /**
     * UAT-02: End-to-end project revised contract value.
     * Original: LKR 5.0m, Approved variation: LKR 0.5m => RCV: LKR 5.5m.
     */
    public function test_project_revised_contract_value_recalculates_on_approved_variation(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-FF-001',
            'name' => 'John Doe',
        ]);

        $project = Project::create([
            'project_code' => 'PRJ-FF-001',
            'client_id' => $client->id,
            'title' => 'Villa Renovation',
            'contract_amount' => 5000000.00,
            'status' => 'Active',
        ]);

        $this->assertEquals(5000000.00, $project->revised_contract_value);

        // Draft variation should NOT affect RCV
        $variation = ProjectVariation::create([
            'project_id' => $project->id,
            'variation_code' => 'VAR-FF-001',
            'description' => 'Extra wiring',
            'variation_amount' => 500000.00,
            'state' => 'Draft',
        ]);
        $this->assertEquals(5000000.00, $project->fresh()->revised_contract_value);

        // Approved variation DOES affect RCV
        $variation->update(['state' => 'Approved']);
        $this->assertEquals(5500000.00, $project->fresh()->revised_contract_value);
    }

    /**
     * UAT-03: Posted vs draft expense and supplier settlements.
     * Draft LKR 80k excluded; Posted LKR 80k included; payment LKR 30k does not change cost.
     */
    public function test_draft_expense_excluded_posted_included_settlement_does_not_duplicate_cost(): void
    {
        $client = Client::create(['client_code' => 'CLI-FF-002', 'name' => 'Jane']);
        $project = Project::create([
            'project_code' => 'PRJ-FF-002',
            'client_id' => $client->id,
            'title' => 'Office Fitting',
            'contract_amount' => 1000000.00,
        ]);
        $category = ExpenseCategory::first();

        // 1. Draft expense
        $draftExpense = Expense::create([
            'expense_code' => 'EXP-DRAFT-001',
            'expense_date' => now()->toDateString(),
            'state' => 'Draft',
            'total_amount' => 80000.00,
        ]);
        ExpenseAllocation::create([
            'expense_id' => $draftExpense->id,
            'project_id' => $project->id,
            'category_id' => $category->id,
            'quantity' => 1,
            'unit_price' => 80000.00,
            'line_total' => 80000.00,
        ]);

        // Direct cost must be 0 for draft
        $this->assertEquals(0.00, $project->fresh()->non_labour_incurred_cost);

        // 2. Mark as Posted
        $draftExpense->update(['state' => 'Posted']);
        $this->assertEquals(80000.00, $project->fresh()->non_labour_incurred_cost);

        // 3. Partial supplier payment of LKR 30,000
        ExpenseSettlement::create([
            'expense_id' => $draftExpense->id,
            'payment_date' => now()->toDateString(),
            'amount' => 30000.00,
            'method' => 'Cash',
            'state' => 'Confirmed',
        ]);

        // Incurred cost must remain exactly LKR 80,000 (payment settles liability, does not add cost)
        $this->assertEquals(80000.00, $project->fresh()->non_labour_incurred_cost);
        $this->assertEquals(80000.00, $project->fresh()->direct_cost);
    }

    /**
     * UAT-07: Contract 5.5m, expense 1.25m, wages 0.45m => gross profit 3.8m.
     */
    public function test_indicative_gross_profit_and_margin_calculation(): void
    {
        $client = Client::create(['client_code' => 'CLI-FF-003', 'name' => 'Client 3']);
        $project = Project::create([
            'project_code' => 'PRJ-FF-003',
            'client_id' => $client->id,
            'title' => 'Commercial Mall Fitout',
            'contract_amount' => 5000000.00,
        ]);
        ProjectVariation::create([
            'project_id' => $project->id,
            'variation_code' => 'VAR-002',
            'description' => 'HVAC upgrade',
            'variation_amount' => 500000.00,
            'state' => 'Approved',
        ]);

        $category = ExpenseCategory::first();
        $expense = Expense::create([
            'expense_code' => 'EXP-POSTED-001',
            'expense_date' => now()->toDateString(),
            'state' => 'Posted',
            'total_amount' => 1250000.00,
        ]);
        ExpenseAllocation::create([
            'expense_id' => $expense->id,
            'project_id' => $project->id,
            'category_id' => $category->id,
            'line_total' => 1250000.00,
        ]);

        // Add labour wage allocation
        $period = PayrollPeriod::create(['month' => 10, 'year' => 2026, 'status' => 'Locked']);
        $worker = Worker::create(['worker_code' => 'WRK-FF-001', 'name' => 'Nimal']);
        $earning = PayrollEarning::create([
            'period_id' => $period->id,
            'worker_id' => $worker->id,
            'gross_earning' => 450000.00,
            'net_payable' => 450000.00,
        ]);
        PayrollAllocation::create([
            'earning_id' => $earning->id,
            'project_id' => $project->id,
            'allocated_amount' => 450000.00,
        ]);

        $p = $project->fresh();
        $this->assertEquals(5500000.00, $p->revised_contract_value);
        $this->assertEquals(1250000.00, $p->non_labour_incurred_cost);
        $this->assertEquals(450000.00, $p->earned_labour_cost);
        $this->assertEquals(1700000.00, $p->direct_cost);
        $this->assertEquals(3800000.00, $p->indicative_gross_profit);
        $this->assertEquals(69.09, $p->indicative_gross_margin_percent);
    }
}
