<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            DB::statement('PRAGMA foreign_keys = OFF;');

            // 1. Rebuild expense_allocations without category_id
            if (Schema::hasTable('expense_allocations')) {
                DB::statement('CREATE TABLE expense_allocations_temp AS SELECT id, expense_id, project_id, description, quantity, unit_price, line_total, is_overhead, created_at, updated_at FROM expense_allocations;');
                DB::statement('DROP TABLE expense_allocations;');
                DB::statement('CREATE TABLE expense_allocations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                    expense_id INTEGER NOT NULL,
                    project_id INTEGER,
                    description TEXT,
                    quantity NUMERIC NOT NULL DEFAULT 1.00,
                    unit_price NUMERIC NOT NULL DEFAULT 0.00,
                    line_total NUMERIC NOT NULL DEFAULT 0.00,
                    is_overhead INTEGER NOT NULL DEFAULT 0,
                    created_at DATETIME,
                    updated_at DATETIME,
                    FOREIGN KEY (expense_id) REFERENCES expenses (id) ON DELETE CASCADE,
                    FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL
                );');
                DB::statement('INSERT INTO expense_allocations SELECT * FROM expense_allocations_temp;');
                DB::statement('DROP TABLE expense_allocations_temp;');
            }

            // 2. Rebuild workers without trade_id
            if (Schema::hasTable('workers')) {
                DB::statement('CREATE TABLE workers_temp AS SELECT id, worker_code, name, contact, join_date, status, payment_details, notes, created_at, updated_at, deleted_at FROM workers;');
                DB::statement('DROP TABLE workers;');
                DB::statement('CREATE TABLE workers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
                    worker_code VARCHAR NOT NULL UNIQUE,
                    name VARCHAR NOT NULL,
                    contact VARCHAR,
                    join_date DATE,
                    status VARCHAR NOT NULL DEFAULT "active",
                    payment_details TEXT,
                    notes TEXT,
                    created_at DATETIME,
                    updated_at DATETIME,
                    deleted_at DATETIME
                );');
                DB::statement('INSERT INTO workers SELECT * FROM workers_temp;');
                DB::statement('DROP TABLE workers_temp;');
            }

            Schema::dropIfExists('project_budgets');
            Schema::dropIfExists('expense_categories');
            Schema::dropIfExists('trades');

            DB::statement('PRAGMA foreign_keys = ON;');
            return;
        }

        // Standard SQL (PostgreSQL / MySQL)
        Schema::disableForeignKeyConstraints();

        if (Schema::hasTable('expense_allocations') && Schema::hasColumn('expense_allocations', 'category_id')) {
            Schema::table('expense_allocations', function (Blueprint $table) {
                $table->dropForeign(['category_id']);
                $table->dropColumn('category_id');
            });
        }

        if (Schema::hasTable('workers') && Schema::hasColumn('workers', 'trade_id')) {
            Schema::table('workers', function (Blueprint $table) {
                $table->dropForeign(['trade_id']);
                $table->dropColumn('trade_id');
            });
        }

        Schema::dropIfExists('project_budgets');
        Schema::dropIfExists('expense_categories');
        Schema::dropIfExists('trades');

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        Schema::create('trades', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('expense_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('project_budgets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('expense_categories')->cascadeOnDelete();
            $table->decimal('budget_amount', 15, 2)->default(0.00);
            $table->unsignedInteger('version')->default(1);
            $table->date('effective_date')->nullable();
            $table->timestamps();
        });

        if (Schema::hasTable('workers') && !Schema::hasColumn('workers', 'trade_id')) {
            Schema::table('workers', function (Blueprint $table) {
                $table->foreignId('trade_id')->nullable()->constrained('trades')->nullOnDelete();
            });
        }

        if (Schema::hasTable('expense_allocations') && !Schema::hasColumn('expense_allocations', 'category_id')) {
            Schema::table('expense_allocations', function (Blueprint $table) {
                $table->foreignId('category_id')->nullable()->constrained('expense_categories')->nullOnDelete();
            });
        }
    }
};
