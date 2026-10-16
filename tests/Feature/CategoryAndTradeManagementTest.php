<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\ProjectBudget;
use App\Models\Trade;
use App\Models\User;
use App\Models\Worker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryAndTradeManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $staff;
    protected ExpenseCategory $category;
    protected Trade $trade;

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

        $this->category = ExpenseCategory::create([
            'name' => 'Concrete & Masonry Materials',
            'description' => 'Direct materials for structural masonry',
            'status' => 'active',
        ]);

        $this->trade = Trade::create([
            'name' => 'Master Carpenter',
            'description' => 'Precision formwork and joinery specialist',
            'status' => 'active',
        ]);
    }

    /**
     * Admin can toggle category status between active and inactive.
     */
    public function test_admin_can_toggle_category_status(): void
    {
        // Deactivate
        $response = $this->actingAs($this->admin)->post(route('settings.categories.status', $this->category));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('expense_categories', [
            'id' => $this->category->id,
            'status' => 'inactive',
        ]);

        // Reactivate
        $response = $this->actingAs($this->admin)->post(route('settings.categories.status', $this->category));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('expense_categories', [
            'id' => $this->category->id,
            'status' => 'active',
        ]);
    }

    /**
     * Admin can delete (soft delete) category.
     */
    public function test_admin_can_delete_category(): void
    {
        $response = $this->actingAs($this->admin)->delete(route('settings.categories.destroy', $this->category));
        $response->assertSessionHas('success');

        $this->assertSoftDeleted('expense_categories', [
            'id' => $this->category->id,
        ]);
    }

    /**
     * Staff cannot toggle category status (403 Forbidden).
     */
    public function test_staff_cannot_toggle_category_status(): void
    {
        $response = $this->actingAs($this->staff)->post(route('settings.categories.status', $this->category));
        $response->assertForbidden();

        $this->assertDatabaseHas('expense_categories', [
            'id' => $this->category->id,
            'status' => 'active',
        ]);
    }

    /**
     * Staff cannot delete category (403 Forbidden).
     */
    public function test_staff_cannot_delete_category(): void
    {
        $response = $this->actingAs($this->staff)->delete(route('settings.categories.destroy', $this->category));
        $response->assertForbidden();

        $this->assertNotSoftDeleted('expense_categories', [
            'id' => $this->category->id,
        ]);
    }

    /**
     * Historical expense allocations and project budgets remain readable when category is deleted (MST-05).
     */
    public function test_deleted_category_remains_readable_on_allocations_and_budgets(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Metro Real Estate',
            'status' => 'active',
        ]);

        $project = Project::create([
            'client_id' => $client->id,
            'project_code' => 'PRJ-2026-001',
            'title' => 'Cinnamon Gardens Highrise',
            'status' => 'Active',
            'contract_amount' => 10000000.00,
            'start_date' => now()->toDateString(),
        ]);

        $budget = ProjectBudget::create([
            'project_id' => $project->id,
            'category_id' => $this->category->id,
            'budgeted_amount' => 500000.00,
        ]);

        $expense = Expense::create([
            'expense_code' => 'EXP-00001',
            'expense_date' => now()->toDateString(),
            'state' => 'Posted',
            'total_amount' => 120000.00,
            'created_by' => $this->admin->id,
        ]);

        $allocation = ExpenseAllocation::create([
            'expense_id' => $expense->id,
            'project_id' => $project->id,
            'category_id' => $this->category->id,
            'amount' => 120000.00,
        ]);

        // Soft-delete category
        $this->actingAs($this->admin)->delete(route('settings.categories.destroy', $this->category));
        $this->assertSoftDeleted('expense_categories', ['id' => $this->category->id]);

        // Verify allocation still resolves category
        $freshAllocation = ExpenseAllocation::with('category')->find($allocation->id);
        $this->assertNotNull($freshAllocation);
        $this->assertNotNull($freshAllocation->category);
        $this->assertEquals('Concrete & Masonry Materials', $freshAllocation->category->name);

        // Verify budget still resolves category
        $freshBudget = ProjectBudget::with('category')->find($budget->id);
        $this->assertNotNull($freshBudget);
        $this->assertNotNull($freshBudget->category);
        $this->assertEquals('Concrete & Masonry Materials', $freshBudget->category->name);
    }

    /**
     * Admin can toggle trade status between active and inactive.
     */
    public function test_admin_can_toggle_trade_status(): void
    {
        // Deactivate
        $response = $this->actingAs($this->admin)->post(route('settings.trades.status', $this->trade));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('trades', [
            'id' => $this->trade->id,
            'status' => 'inactive',
        ]);

        // Reactivate
        $response = $this->actingAs($this->admin)->post(route('settings.trades.status', $this->trade));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('trades', [
            'id' => $this->trade->id,
            'status' => 'active',
        ]);
    }

    /**
     * Admin can delete (soft delete) trade.
     */
    public function test_admin_can_delete_trade(): void
    {
        $response = $this->actingAs($this->admin)->delete(route('settings.trades.destroy', $this->trade));
        $response->assertSessionHas('success');

        $this->assertSoftDeleted('trades', [
            'id' => $this->trade->id,
        ]);
    }

    /**
     * Staff cannot toggle trade status (403 Forbidden).
     */
    public function test_staff_cannot_toggle_trade_status(): void
    {
        $response = $this->actingAs($this->staff)->post(route('settings.trades.status', $this->trade));
        $response->assertForbidden();

        $this->assertDatabaseHas('trades', [
            'id' => $this->trade->id,
            'status' => 'active',
        ]);
    }

    /**
     * Staff cannot delete trade (403 Forbidden).
     */
    public function test_staff_cannot_delete_trade(): void
    {
        $response = $this->actingAs($this->staff)->delete(route('settings.trades.destroy', $this->trade));
        $response->assertForbidden();

        $this->assertNotSoftDeleted('trades', [
            'id' => $this->trade->id,
        ]);
    }

    /**
     * Historical workers assigned to a deleted trade retain trade attribution (MST-05).
     */
    public function test_deleted_trade_remains_readable_on_worker_profiles(): void
    {
        $worker = Worker::create([
            'worker_code' => 'WRK-001',
            'name' => 'Sunil Perera',
            'trade_id' => $this->trade->id,
            'status' => 'active',
        ]);

        // Soft-delete trade
        $this->actingAs($this->admin)->delete(route('settings.trades.destroy', $this->trade));
        $this->assertSoftDeleted('trades', ['id' => $this->trade->id]);

        // Verify worker still resolves trade
        $freshWorker = Worker::with('trade')->find($worker->id);
        $this->assertNotNull($freshWorker);
        $this->assertNotNull($freshWorker->trade);
        $this->assertEquals('Master Carpenter', $freshWorker->trade->name);
    }
}
