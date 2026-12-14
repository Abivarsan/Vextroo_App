<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Document;
use App\Models\Expense;
use App\Models\Project;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FasterExpenseLoggingTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Project $projectA;
    private Project $projectB;
    private Vendor $vendor;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $client = Client::create([
            'client_code' => 'CLI-EXP-01',
            'name' => 'Site Client Ltd',
            'status' => 'active',
        ]);

        $this->projectA = Project::create([
            'project_code' => 'PRJ-EXP-01',
            'client_id' => $client->id,
            'title' => 'Alpha Site Build',
            'contract_amount' => 100000,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);

        $this->projectB = Project::create([
            'project_code' => 'PRJ-EXP-02',
            'client_id' => $client->id,
            'title' => 'Beta Renovation',
            'contract_amount' => 50000,
            'status' => 'Active',
            'priority' => 'High',
        ]);

        $this->vendor = Vendor::create([
            'vendor_code' => 'VND-001',
            'name' => 'Wickes Trade',
            'status' => 'active',
        ]);
    }

    public function test_unauthenticated_user_cannot_view_or_create_expenses(): void
    {
        $this->get(route('expenses.create'))->assertRedirect(route('login'));

        $this->post(route('expenses.store'), [
            'expense_code' => 'EXP-UNAUTH',
            'expense_date' => '2026-12-14',
            'state' => 'Posted',
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'description' => 'Timber',
                    'quantity' => 2,
                    'unit_price' => 50,
                    'is_overhead' => false,
                ],
            ],
        ])->assertRedirect(route('login'));

        $this->assertDatabaseMissing('expenses', ['expense_code' => 'EXP-UNAUTH']);
    }

    public function test_create_page_passes_contextual_project_id_and_null_when_global(): void
    {
        $this->actingAs($this->user)
            ->get(route('expenses.create', ['project_id' => $this->projectB->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Expenses/Create')
                ->where('selectedProjectId', $this->projectB->id)
            );

        $this->actingAs($this->user)
            ->get(route('expenses.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Expenses/Create')
                ->where('selectedProjectId', null)
            );
    }

    public function test_quick_entry_single_line_posted_expense_and_custom_vendor(): void
    {
        $response = $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-Q-001',
            'expense_date' => '2026-12-14',
            'vendor_id' => '',
            'vendor_name_adhoc' => 'Shell Fuel Station',
            'state' => 'Posted',
            'invoice_no' => '',
            'tax_amount' => '0.00',
            'notes' => '',
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'description' => 'Site van diesel',
                    'quantity' => '2.5',
                    'unit_price' => '33.33',
                    'is_overhead' => false,
                ],
            ],
        ]);

        $expense = Expense::where('expense_code', 'EXP-Q-001')->first();
        $this->assertNotNull($expense);
        $response->assertRedirect(route('expenses.show', $expense->id));
        $this->assertEquals('Posted', $expense->state);
        $this->assertEquals('Shell Fuel Station', $expense->vendor_name_adhoc);
        // CurrencyMath: round(2.5 * 33.33, 2) = 83.33
        $this->assertEquals(83.33, (float) $expense->total_amount);
        $this->assertEquals(83.33, (float) $expense->allocations()->first()->line_total);
    }

    public function test_advanced_multi_line_mixed_project_and_overhead_with_tax_and_notes(): void
    {
        $response = $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-ADV-001',
            'expense_date' => '2026-12-14',
            'vendor_id' => $this->vendor->id,
            'vendor_name_adhoc' => '',
            'state' => 'Posted',
            'invoice_no' => 'INV-8842',
            'tax_amount' => '45.50',
            'notes' => 'Split across Alpha site and head office.',
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'description' => 'Plasterboard sheets',
                    'quantity' => '10',
                    'unit_price' => '12.50',
                    'is_overhead' => false,
                ],
                [
                    'project_id' => '',
                    'description' => 'Office stationery',
                    'quantity' => '3',
                    'unit_price' => '15.25',
                    'is_overhead' => true,
                ],
            ],
        ]);

        $expense = Expense::where('expense_code', 'EXP-ADV-001')->first();
        $this->assertNotNull($expense);
        $response->assertRedirect(route('expenses.show', $expense->id));
        // Line 1: 125.00, Line 2: 45.75 -> Subtotal 170.75 + Tax 45.50 = 216.25
        $this->assertEquals(216.25, (float) $expense->total_amount);
        $this->assertEquals(45.50, (float) $expense->tax_amount);
        $this->assertEquals('INV-8842', $expense->invoice_no);
        $this->assertEquals('Split across Alpha site and head office.', $expense->notes);

        $allocations = $expense->allocations()->orderBy('id')->get();
        $this->assertCount(2, $allocations);
        $this->assertEquals($this->projectA->id, $allocations[0]->project_id);
        $this->assertFalse((bool) $allocations[0]->is_overhead);
        $this->assertNull($allocations[1]->project_id);
        $this->assertTrue((bool) $allocations[1]->is_overhead);
    }

    public function test_draft_expense_creation_and_post_transition_preserved(): void
    {
        $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-DRF-001',
            'expense_date' => '2026-12-14',
            'vendor_id' => $this->vendor->id,
            'state' => 'Draft',
            'tax_amount' => '0.00',
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'description' => 'Pending quote order',
                    'quantity' => '1',
                    'unit_price' => '400.00',
                    'is_overhead' => false,
                ],
            ],
        ])->assertRedirect();

        $expense = Expense::where('expense_code', 'EXP-DRF-001')->firstOrFail();
        $this->assertEquals('Draft', $expense->state);

        $this->actingAs($this->user)
            ->post(route('expenses.post', $expense->id))
            ->assertRedirect();

        $this->assertEquals('Posted', $expense->fresh()->state);
    }

    public function test_receipt_upload_supported_and_rejects_unsupported_or_oversized(): void
    {
        Storage::fake('public');

        $validPdf = UploadedFile::fake()->create('receipt.pdf', 500, 'application/pdf');
        $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-RCP-001',
            'expense_date' => '2026-12-14',
            'vendor_id' => $this->vendor->id,
            'state' => 'Posted',
            'tax_amount' => '0.00',
            'receipt_file' => $validPdf,
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'description' => 'Hardware pack',
                    'quantity' => '1',
                    'unit_price' => '75.00',
                    'is_overhead' => false,
                ],
            ],
        ])->assertRedirect();

        $expense = Expense::where('expense_code', 'EXP-RCP-001')->firstOrFail();
        $doc = Document::where('parent_type', 'Expense')->where('parent_id', $expense->id)->first();
        $this->assertNotNull($doc);
        Storage::disk('public')->assertExists($doc->file_path);

        // Unsupported file type (.txt)
        $badType = UploadedFile::fake()->create('notes.txt', 10, 'text/plain');
        $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-RCP-BAD',
            'expense_date' => '2026-12-14',
            'state' => 'Posted',
            'receipt_file' => $badType,
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'quantity' => '1',
                    'unit_price' => '10',
                    'is_overhead' => false,
                ],
            ],
        ])->assertSessionHasErrors(['receipt_file']);

        // Oversized file (> 10240 KB)
        $oversized = UploadedFile::fake()->create('huge.pdf', 11000, 'application/pdf');
        $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-RCP-BIG',
            'expense_date' => '2026-12-14',
            'state' => 'Posted',
            'receipt_file' => $oversized,
            'lines' => [
                [
                    'project_id' => $this->projectA->id,
                    'quantity' => '1',
                    'unit_price' => '10',
                    'is_overhead' => false,
                ],
            ],
        ])->assertSessionHasErrors(['receipt_file']);
    }

    public function test_validation_rejects_duplicate_code_invalid_quantities_prices_and_ids(): void
    {
        Expense::create([
            'expense_code' => 'EXP-DUP-999',
            'expense_date' => '2026-12-14',
            'state' => 'Posted',
            'total_amount' => 10,
            'tax_amount' => 0,
            'created_by' => $this->user->id,
        ]);

        $this->actingAs($this->user)->post(route('expenses.store'), [
            'expense_code' => 'EXP-DUP-999',
            'expense_date' => 'invalid-date',
            'vendor_id' => 999999,
            'state' => 'InvalidState',
            'tax_amount' => -5,
            'lines' => [
                [
                    'project_id' => 999999,
                    'quantity' => 0,
                    'unit_price' => -20,
                    'is_overhead' => false,
                ],
            ],
        ])->assertSessionHasErrors([
            'expense_code',
            'expense_date',
            'vendor_id',
            'state',
            'tax_amount',
            'lines.0.project_id',
            'lines.0.quantity',
            'lines.0.unit_price',
        ]);
    }
}
