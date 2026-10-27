<?php

namespace Database\Seeders;

use App\Models\ExpenseCategory;
use App\Models\SystemSetting;
use App\Models\Trade;
use App\Models\User;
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
        foreach ($categoriesData as $cat) {
            ExpenseCategory::firstOrCreate(['name' => $cat['name']], $cat);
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
        foreach ($tradesData as $trade) {
            Trade::firstOrCreate(['name' => $trade['name']], $trade);
        }

        // 5. Default System Settings
        SystemSetting::set('currency', 'GBP');
        SystemSetting::set('timezone', 'Europe/London');
        SystemSetting::set('standard_hours_per_day', 8.0);
        SystemSetting::set('overtime_multiplier', 1.5);
    }
}
