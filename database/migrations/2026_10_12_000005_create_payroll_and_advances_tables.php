<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payroll_periods', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('month'); // 1-12
            $table->unsignedSmallInteger('year');
            $table->string('status')->default('Open'); // Open, Reviewed, Locked
            $table->timestamp('calculated_at')->nullable();
            $table->timestamp('locked_at')->nullable();
            $table->foreignId('locked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['month', 'year']);
        });

        Schema::create('payroll_earnings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('period_id')->constrained('payroll_periods')->cascadeOnDelete();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->string('rate_type')->default('Daily');
            $table->decimal('rate_applied', 15, 2)->default(0.00);
            $table->decimal('payable_days', 6, 2)->default(0.00);
            $table->decimal('payable_hours', 6, 2)->default(0.00);
            $table->decimal('base_pay', 15, 2)->default(0.00);
            $table->decimal('overtime_pay', 15, 2)->default(0.00);
            $table->decimal('bonus_pay', 15, 2)->default(0.00);
            $table->decimal('deduction_amount', 15, 2)->default(0.00);
            $table->decimal('gross_earning', 15, 2)->default(0.00);
            $table->decimal('applied_advances', 15, 2)->default(0.00);
            $table->decimal('payouts_settled', 15, 2)->default(0.00);
            $table->decimal('net_payable', 15, 2)->default(0.00);
            $table->text('calculation_notes')->nullable();
            $table->timestamps();
        });

        Schema::create('payroll_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('earning_id')->constrained('payroll_earnings')->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained('projects')->nullOnDelete();
            $table->decimal('allocated_amount', 15, 2)->default(0.00);
            $table->string('basis')->nullable(); // hours, percentage, manual
            $table->timestamps();
        });

        Schema::create('wage_advances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->date('advance_date');
            $table->decimal('amount', 15, 2)->default(0.00);
            $table->decimal('applied_amount', 15, 2)->default(0.00);
            $table->string('state')->default('Pending'); // Pending, Partially Applied, Applied, Voided
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('wage_settlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->foreignId('period_id')->constrained('payroll_periods')->cascadeOnDelete();
            $table->date('payment_date');
            $table->decimal('amount', 15, 2)->default(0.00);
            $table->string('method')->default('Cash'); // Cash, Bank Transfer, Cheque
            $table->string('reference')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('wage_settlement_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('settlement_id')->constrained('wage_settlements')->cascadeOnDelete();
            $table->foreignId('payroll_allocation_id')->constrained('payroll_allocations')->cascadeOnDelete();
            $table->decimal('allocated_amount', 15, 2)->default(0.00);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wage_settlement_allocations');
        Schema::dropIfExists('wage_settlements');
        Schema::dropIfExists('wage_advances');
        Schema::dropIfExists('payroll_allocations');
        Schema::dropIfExists('payroll_earnings');
        Schema::dropIfExists('payroll_periods');
    }
};
