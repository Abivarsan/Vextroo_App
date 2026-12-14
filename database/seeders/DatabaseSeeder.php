<?php

namespace Database\Seeders;

use App\Models\SystemSetting;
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

        // 3. Default System Settings
        SystemSetting::set('currency', 'GBP');
        SystemSetting::set('timezone', 'Europe/London');
        SystemSetting::set('standard_hours_per_day', 8.0);
        SystemSetting::set('overtime_multiplier', 1.5);
    }
}
