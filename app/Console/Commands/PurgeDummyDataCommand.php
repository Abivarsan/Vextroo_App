<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class PurgeDummyDataCommand extends Command
{
    protected $signature = 'app:purge-dummy-data {--force : Force purge without confirmation}';
    protected $description = 'Purges all dummy operational data while preserving Admin and Staff users and system settings';

    public function handle(): int
    {
        $this->info('Starting dummy data purge...');

        DB::statement('PRAGMA foreign_keys = OFF;');

        $tables = [
            'project_budgets',
            'project_variations',
            'project_tasks',
            'projects',
            'expense_allocations',
            'expense_settlements',
            'expenses',
            'work_logs',
            'wage_rates',
            'wage_advances',
            'wage_settlement_allocations',
            'wage_settlements',
            'worker_assignments',
            'workers',
            'payroll_allocations',
            'payroll_earnings',
            'payroll_periods',
            'client_receipts',
            'client_invoices',
            'clients',
            'vendors',
            'documents',
            'audit_events',
        ];

        foreach ($tables as $table) {
            $count = DB::table($table)->count();
            DB::table($table)->delete();
            $this->line("  ✓ Cleared table: {$table} ({$count} rows removed)");
        }

        DB::statement('PRAGMA foreign_keys = ON;');

        $users = User::all(['id', 'email', 'username', 'role']);
        $this->info("Purge complete! Preserved {$users->count()} active user accounts (Admin & Staff):");
        foreach ($users as $u) {
            $this->line("  - [{$u->role}] {$u->email} (username: {$u->username})");
        }

        return self::SUCCESS;
    }
}
