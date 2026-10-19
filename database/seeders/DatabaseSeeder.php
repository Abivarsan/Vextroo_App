<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\ExpenseSettlement;
use App\Models\Project;
use App\Models\ProjectBudget;
use App\Models\ProjectTask;
use App\Models\ProjectVariation;
use App\Models\SystemSetting;
use App\Models\Trade;
use App\Models\User;
use App\Models\Vendor;
use App\Models\WageAdvance;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // 1. Initial Admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@vextroo.com'],
            [
                'name' => 'System Admin',
                'username' => 'admin',
                'password' => Hash::make('Password123!'),
                'role' => 'admin',
                'phone' => '+94 77 123 4567',
                'status' => 'active',
            ]
        );
        if (empty($admin->username)) {
            $admin->update(['username' => 'admin']);
        }

        // 2. Initial Staff user
        $staff = User::firstOrCreate(
            ['email' => 'staff@vextroo.com'],
            [
                'name' => 'Operations Staff',
                'username' => 'staff',
                'password' => Hash::make('Password123!'),
                'role' => 'staff',
                'phone' => '+94 71 987 6543',
                'status' => 'active',
            ]
        );
        if (empty($staff->username)) {
            $staff->update(['username' => 'staff']);
        }

        // 3. Default Expense Categories
        $categoriesData = [
            ['name' => 'Materials', 'description' => 'Cement, sand, timber, paint, fittings, etc.'],
            ['name' => 'Subcontractors', 'description' => 'Specialized trade subcontracting fees'],
            ['name' => 'Equipment & Machinery', 'description' => 'Plant hire, scaffolding, mixers, tools'],
            ['name' => 'Transport & Logistics', 'description' => 'Delivery, vehicle rent, fuel, haulage'],
            ['name' => 'Site Utilities', 'description' => 'Temporary water, electricity, site security'],
            ['name' => 'Office Overhead', 'description' => 'Administrative, software, management overhead'],
        ];
        $catModels = [];
        foreach ($categoriesData as $cat) {
            $catModels[$cat['name']] = ExpenseCategory::firstOrCreate(['name' => $cat['name']], $cat);
        }

        // 4. Default Trades
        $tradesData = [
            ['name' => 'Carpentry', 'description' => 'Woodwork, forms, partitions, joinery'],
            ['name' => 'Electrical', 'description' => 'Conduit, wiring, DB, lighting, power'],
            ['name' => 'Plumbing', 'description' => 'Piping, fittings, sanitary ware'],
            ['name' => 'Painting', 'description' => 'Surface preparation, primer, finishing coats'],
            ['name' => 'Tiling', 'description' => 'Floor & wall tiles, waterproofing, grouting'],
            ['name' => 'Fitting & Fabrication', 'description' => 'Aluminium, steel, glass, gypsum board'],
            ['name' => 'General Labour', 'description' => 'Site clearing, loading, mixing, assistance'],
        ];
        $tradeModels = [];
        foreach ($tradesData as $trade) {
            $tradeModels[$trade['name']] = Trade::firstOrCreate(['name' => $trade['name']], $trade);
        }

        // 5. Default System Settings
        SystemSetting::set('currency', 'GBP');
        SystemSetting::set('timezone', 'Europe/London');
        SystemSetting::set('standard_hours_per_day', 8.0);
        SystemSetting::set('overtime_multiplier', 1.5);

        // 6. Clients
        $client1 = Client::firstOrCreate(
            ['client_code' => 'CLI-001'],
            [
                'name' => 'Prime Landmark Holdings',
                'organization' => 'Prime Group PLC',
                'phone' => '+94 11 255 1200',
                'email' => 'contracts@prime.lk',
                'billing_address' => 'No. 75, D.S. Senanayake Mw, Colombo 08',
                'status' => 'active',
            ]
        );

        $client2 = Client::firstOrCreate(
            ['client_code' => 'CLI-002'],
            [
                'name' => 'Fairway Horizons Ltd',
                'organization' => 'Fairway Properties',
                'phone' => '+94 11 432 9900',
                'email' => 'projects@fairway.lk',
                'billing_address' => 'No. 100, Buthgamuwa Road, Rajagiriya',
                'status' => 'active',
            ]
        );

        // 7. Vendors
        $vendor1 = Vendor::firstOrCreate(
            ['vendor_code' => 'VEN-001'],
            [
                'name' => 'Tokyo Supermix Cement Ltd',
                'type' => 'supplier',
                'phone' => '+94 11 267 8900',
                'email' => 'sales@tokyo.lk',
                'bank_reference' => 'Commercial Bank - 1002345678 (Colombo 03)',
                'status' => 'active',
            ]
        );

        $vendor2 = Vendor::firstOrCreate(
            ['vendor_code' => 'VEN-002'],
            [
                'name' => 'Lanka Aluminium Industries',
                'type' => 'supplier',
                'phone' => '+94 11 298 7654',
                'email' => 'invoicing@lanka-alu.lk',
                'bank_reference' => 'Hatton National Bank - 2004567890 (Ekala)',
                'status' => 'active',
            ]
        );

        $vendor3 = Vendor::firstOrCreate(
            ['vendor_code' => 'VEN-003'],
            [
                'name' => 'ElectroPower MEP Subcontractors',
                'type' => 'subcontractor',
                'phone' => '+94 77 345 6789',
                'email' => 'contracts@electropower.lk',
                'bank_reference' => 'Sampath Bank - 0034567891 (Nugegoda)',
                'status' => 'active',
            ]
        );

        // 8. Projects
        $p1 = Project::firstOrCreate(
            ['project_code' => 'PRJ-2026-001'],
            [
                'title' => 'Cinnamon Gardens Luxury Villa Residence',
                'client_id' => $client1->id,
                'category' => 'Residential',
                'site_address' => 'No. 14, Albert Crescent, Colombo 07',
                'description' => 'Turnkey structural civil works, MEP installation, custom teak joinery and interior fitouts.',
                'contract_amount' => 12500000.00,
                'planned_start_date' => Carbon::now()->startOfMonth()->subMonths(1)->toDateString(),
                'planned_end_date' => Carbon::now()->addMonths(5)->toDateString(),
                'status' => 'Active',
                'priority' => 'High',
                'progress_percent' => 35,
            ]
        );

        $p2 = Project::firstOrCreate(
            ['project_code' => 'PRJ-2026-002'],
            [
                'title' => 'Rajagiriya Commercial Showroom Complex',
                'client_id' => $client2->id,
                'category' => 'Commercial',
                'site_address' => 'No. 220, Sri Jayawardenepura Mw, Rajagiriya',
                'description' => 'Structural retrofit, curtain wall glazing, porcelain tile finishes and HVAC ducting.',
                'contract_amount' => 8400000.00,
                'planned_start_date' => Carbon::now()->startOfMonth()->toDateString(),
                'planned_end_date' => Carbon::now()->addMonths(4)->toDateString(),
                'status' => 'Active',
                'priority' => 'Medium',
                'progress_percent' => 15,
            ]
        );

        // Budgets for Project 1
        if ($p1->budgets()->count() === 0) {
            ProjectBudget::create(['project_id' => $p1->id, 'category_id' => $catModels['Materials']->id, 'budget_amount' => 6000000.00]);
            ProjectBudget::create(['project_id' => $p1->id, 'category_id' => $catModels['Subcontractors']->id, 'budget_amount' => 2500000.00]);
            ProjectBudget::create(['project_id' => $p1->id, 'category_id' => $catModels['Equipment & Machinery']->id, 'budget_amount' => 800000.00]);
        }

        // Variation for Project 1
        if ($p1->variations()->count() === 0) {
            ProjectVariation::create([
                'project_id' => $p1->id,
                'variation_code' => 'VAR-PRJ-2026-001-01',
                'description' => 'Additional Italian Marble & Swimming Pool Deck',
                'variation_amount' => 750000.00,
                'state' => 'Approved',
                'decision_date' => Carbon::now()->subDays(10)->toDateString(),
            ]);
        }

        // Tasks for Project 1
        if ($p1->tasks()->count() === 0) {
            ProjectTask::create(['project_id' => $p1->id, 'name' => 'Substructure & Foundation Concrete', 'status' => 'Completed', 'progress_percent' => 100]);
            ProjectTask::create(['project_id' => $p1->id, 'name' => 'Brickwork & Superstructure Masonry', 'status' => 'In Progress', 'progress_percent' => 45]);
            ProjectTask::create(['project_id' => $p1->id, 'name' => 'MEP Conduit & First Fix Plumbing', 'status' => 'In Progress', 'progress_percent' => 20]);
        }

        // 9. Workforce
        $w1 = Worker::firstOrCreate(
            ['worker_code' => 'WRK-001'],
            [
                'name' => 'Ruwan Jayasinghe',
                'contact' => '+94 77 111 2233',
                'trade_id' => $tradeModels['Carpentry']->id,
                'join_date' => Carbon::now()->subMonths(6)->toDateString(),
                'status' => 'active',
                'notes' => 'Master Carpenter with 12 years finishing experience',
            ]
        );
        if ($w1->wageRates()->count() === 0) {
            WageRate::create(['worker_id' => $w1->id, 'rate_type' => 'Daily', 'rate_amount' => 3500.00, 'valid_from' => '2026-01-01']);
        }

        $w2 = Worker::firstOrCreate(
            ['worker_code' => 'WRK-002'],
            [
                'name' => 'Sunil Bandara',
                'contact' => '+94 71 222 3344',
                'trade_id' => $tradeModels['Electrical']->id,
                'join_date' => Carbon::now()->subMonths(4)->toDateString(),
                'status' => 'active',
                'notes' => 'Licensed electrician - certified wireman',
            ]
        );
        if ($w2->wageRates()->count() === 0) {
            WageRate::create(['worker_id' => $w2->id, 'rate_type' => 'Daily', 'rate_amount' => 3800.00, 'valid_from' => '2026-01-01']);
        }

        $w3 = Worker::firstOrCreate(
            ['worker_code' => 'WRK-003'],
            [
                'name' => 'Anura Kumara',
                'contact' => '+94 78 333 4455',
                'trade_id' => $tradeModels['General Labour']->id,
                'join_date' => Carbon::now()->subMonths(2)->toDateString(),
                'status' => 'active',
                'notes' => 'Site civil and material assistance',
            ]
        );
        if ($w3->wageRates()->count() === 0) {
            WageRate::create(['worker_id' => $w3->id, 'rate_type' => 'Daily', 'rate_amount' => 2500.00, 'valid_from' => '2026-01-01']);
        }

        $w4 = Worker::firstOrCreate(
            ['worker_code' => 'WRK-004'],
            [
                'name' => 'Priyantha De Silva',
                'contact' => '+94 76 444 5566',
                'trade_id' => $tradeModels['Tiling']->id,
                'join_date' => Carbon::now()->subMonths(8)->toDateString(),
                'status' => 'active',
                'notes' => 'Monthly contracted site foreman and supervisor',
            ]
        );
        if ($w4->wageRates()->count() === 0) {
            WageRate::create(['worker_id' => $w4->id, 'rate_type' => 'Monthly', 'rate_amount' => 95000.00, 'valid_from' => '2026-01-01']);
        }

        // 10. Sample Attendance Logs for Current Month
        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;
        $dates = [
            Carbon::createFromDate($currentYear, $currentMonth, 1)->toDateString(),
            Carbon::createFromDate($currentYear, $currentMonth, 2)->toDateString(),
            Carbon::createFromDate($currentYear, $currentMonth, 3)->toDateString(),
            Carbon::createFromDate($currentYear, $currentMonth, 4)->toDateString(),
        ];

        foreach ($dates as $d) {
            WorkLog::firstOrCreate(
                ['worker_id' => $w1->id, 'project_id' => $p1->id, 'work_date' => $d],
                [
                    'hours' => 8.0,
                    'days' => 1.0,
                    'attendance_state' => 'Present',
                    'overtime_hours' => 2.0,
                    'overtime_amount' => 2.0 * (3500.00 / 8.0) * 1.5,
                    'state' => 'Confirmed',
                    'notes' => 'Carpentry formwork installation',
                ]
            );

            WorkLog::firstOrCreate(
                ['worker_id' => $w2->id, 'project_id' => $p1->id, 'work_date' => $d],
                [
                    'hours' => 8.0,
                    'days' => 1.0,
                    'attendance_state' => 'Present',
                    'overtime_hours' => 0.0,
                    'overtime_amount' => 0.00,
                    'state' => 'Confirmed',
                    'notes' => 'Electrical conduit chasing',
                ]
            );

            WorkLog::firstOrCreate(
                ['worker_id' => $w3->id, 'project_id' => $p2->id, 'work_date' => $d],
                [
                    'hours' => 8.0,
                    'days' => 1.0,
                    'attendance_state' => 'Present',
                    'overtime_hours' => 1.5,
                    'overtime_amount' => 1.5 * (2500.00 / 8.0) * 1.5,
                    'state' => 'Confirmed',
                    'notes' => 'General site assistance and material handling',
                ]
            );
        }

        // 11. Sample Advance
        WageAdvance::firstOrCreate(
            ['worker_id' => $w1->id, 'amount' => 10000.00],
            [
                'advance_date' => Carbon::now()->subDays(5)->toDateString(),
                'applied_amount' => 0.00,
                'state' => 'pending',
                'notes' => 'Emergency family advance approved by site supervisor.',
                'created_by' => $admin->id,
            ]
        );

        // 12. Sample Expenses & Allocations
        if (Expense::count() === 0) {
            $exp1 = Expense::create([
                'expense_code' => 'EXP-2026-0001',
                'vendor_id' => $vendor1->id,
                'invoice_no' => 'VOU-CEMENT-01',
                'expense_date' => Carbon::now()->subDays(10)->toDateString(),
                'total_amount' => 450000.00,
                'tax_amount' => 0.00,
                'notes' => '150 bags of Grade 42.5 Portland cement delivery.',
                'state' => 'Posted',
                'created_by' => $staff->id,
            ]);

            ExpenseAllocation::create([
                'expense_id' => $exp1->id,
                'project_id' => $p1->id,
                'category_id' => $catModels['Materials']->id,
                'description' => 'Ready concrete & cement bags for Villa columns',
                'quantity' => 150,
                'unit_price' => 3000.00,
                'line_total' => 450000.00,
                'is_overhead' => false,
            ]);

            // Partial settlement of expense
            ExpenseSettlement::create([
                'expense_id' => $exp1->id,
                'payment_date' => Carbon::now()->subDays(7)->toDateString(),
                'amount' => 200000.00,
                'method' => 'Bank Transfer',
                'reference' => 'SLIPS-004455',
                'notes' => 'Part-payment advance released.',
                'state' => 'Confirmed',
                'created_by' => $admin->id,
            ]);

            // Indirect company overhead expense
            $exp2 = Expense::create([
                'expense_code' => 'EXP-2026-0002',
                'vendor_id' => null,
                'invoice_no' => 'VOU-HEADOFFICE-01',
                'expense_date' => Carbon::now()->subDays(12)->toDateString(),
                'total_amount' => 85000.00,
                'tax_amount' => 0.00,
                'notes' => 'Head office broadband, cloud CAD licensing and utility dues.',
                'state' => 'Posted',
                'created_by' => $admin->id,
            ]);

            ExpenseAllocation::create([
                'expense_id' => $exp2->id,
                'project_id' => null,
                'category_id' => $catModels['Office Overhead']->id,
                'description' => 'Monthly administrative company overhead',
                'quantity' => 1,
                'unit_price' => 85000.00,
                'line_total' => 85000.00,
                'is_overhead' => true,
            ]);
        }

        // 13. Client Invoicing & Receipt
        if (ClientInvoice::count() === 0) {
            $inv1 = ClientInvoice::create([
                'project_id' => $p1->id,
                'invoice_number' => 'INV-00001',
                'issue_date' => Carbon::now()->subDays(14)->toDateString(),
                'due_date' => Carbon::now()->addDays(16)->toDateString(),
                'amount' => 3000000.00,
                'status' => 'Partially Paid',
                'notes' => 'Milestone 1 Substructure certification billing.',
            ]);

            ClientReceipt::create([
                'project_id' => $p1->id,
                'invoice_id' => $inv1->id,
                'receipt_date' => Carbon::now()->subDays(8)->toDateString(),
                'amount' => 1500000.00,
                'method' => 'Bank Transfer',
                'reference' => 'CEFT-998811',
                'notes' => 'First tranche remittance confirmed in account.',
                'state' => 'Confirmed',
                'created_by' => $admin->id,
            ]);
        }
    }
}
