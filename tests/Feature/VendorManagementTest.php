<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VendorManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $staff;
    protected Vendor $vendor;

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

        $this->vendor = Vendor::create([
            'vendor_code' => 'VEN-001',
            'name' => 'Tokyo Supermix',
            'type' => 'supplier',
            'phone' => '+94 11 234 5678',
            'status' => 'active',
        ]);
    }

    /**
     * Test admin can toggle vendor status between active and inactive.
     */
    public function test_admin_can_toggle_vendor_status(): void
    {
        // Deactivate vendor
        $response = $this->actingAs($this->admin)->post(route('masters.vendors.status', $this->vendor));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('vendors', [
            'id' => $this->vendor->id,
            'status' => 'inactive',
        ]);

        // Reactivate vendor
        $response = $this->actingAs($this->admin)->post(route('masters.vendors.status', $this->vendor));
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('vendors', [
            'id' => $this->vendor->id,
            'status' => 'active',
        ]);
    }

    /**
     * Test admin can soft delete a vendor.
     */
    public function test_admin_can_delete_vendor(): void
    {
        $response = $this->actingAs($this->admin)->delete(route('masters.vendors.destroy', $this->vendor));

        $response->assertSessionHas('success');
        $this->assertSoftDeleted('vendors', [
            'id' => $this->vendor->id,
        ]);
    }

    /**
     * Test staff role cannot toggle vendor status (403 Forbidden).
     */
    public function test_staff_cannot_toggle_vendor_status(): void
    {
        $response = $this->actingAs($this->staff)->post(route('masters.vendors.status', $this->vendor));

        $response->assertForbidden();
        $this->assertDatabaseHas('vendors', [
            'id' => $this->vendor->id,
            'status' => 'active',
        ]);
    }

    /**
     * Test staff role cannot delete a vendor (403 Forbidden).
     */
    public function test_staff_cannot_delete_vendor(): void
    {
        $response = $this->actingAs($this->staff)->delete(route('masters.vendors.destroy', $this->vendor));

        $response->assertForbidden();
        $this->assertNotSoftDeleted('vendors', [
            'id' => $this->vendor->id,
        ]);
    }

    /**
     * Test historical expenses linked to a deleted vendor remain readable with vendor attribution (MST-05).
     */
    public function test_deleted_vendor_remains_readable_on_historical_expenses(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Apex Developments PLC',
            'status' => 'active',
        ]);

        $project = Project::create([
            'client_id' => $client->id,
            'project_code' => 'PRJ-2026-001',
            'title' => 'Cinnamon Gardens Luxury Villa Residence',
            'status' => 'Active',
            'contract_amount' => 5000000.00,
            'start_date' => now()->toDateString(),
        ]);

        $category = ExpenseCategory::create([
            'name' => 'Materials & Consumables',
            'status' => 'active',
        ]);

        $expense = Expense::create([
            'expense_code' => 'EXP-00001',
            'expense_date' => now()->toDateString(),
            'vendor_id' => $this->vendor->id,
            'state' => 'Posted',
            'total_amount' => 45000.00,
            'created_by' => $this->admin->id,
        ]);

        // Soft-delete the vendor
        $this->actingAs($this->admin)->delete(route('masters.vendors.destroy', $this->vendor));
        $this->assertSoftDeleted('vendors', ['id' => $this->vendor->id]);

        // Verify expense still resolves the vendor
        $freshExpense = Expense::with('vendor')->find($expense->id);
        $this->assertNotNull($freshExpense);
        $this->assertNotNull($freshExpense->vendor);
        $this->assertEquals('Tokyo Supermix', $freshExpense->vendor->name);
    }

    public function test_vendor_directory_filters_by_search_query(): void
    {
        Vendor::create([
            'vendor_code' => 'VEN-002',
            'name' => 'Holcim Ready Flow',
            'type' => 'supplier',
            'phone' => '+94 11 987 6543',
            'status' => 'active',
        ]);

        // Search matching Tokyo
        $response = $this->actingAs($this->admin)->get(route('masters.vendors', ['search' => 'Tokyo']));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Masters/Vendors')
            ->has('vendors.data', 1)
            ->where('vendors.data.0.name', 'Tokyo Supermix')
            ->where('filters.search', 'Tokyo')
        );

        // Search matching Holcim by phone
        $responsePhone = $this->actingAs($this->admin)->get(route('masters.vendors', ['search' => '987 6543']));
        $responsePhone->assertOk();
        $responsePhone->assertInertia(fn ($page) => $page
            ->component('Masters/Vendors')
            ->has('vendors.data', 1)
            ->where('vendors.data.0.name', 'Holcim Ready Flow')
        );

        // Search non-existent
        $responseEmpty = $this->actingAs($this->admin)->get(route('masters.vendors', ['search' => 'NonExistentVendor']));
        $responseEmpty->assertOk();
        $responseEmpty->assertInertia(fn ($page) => $page
            ->component('Masters/Vendors')
            ->has('vendors.data', 0)
        );
    }
}
