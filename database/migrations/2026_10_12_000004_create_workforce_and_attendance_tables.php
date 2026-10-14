<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workers', function (Blueprint $table) {
            $table->id();
            $table->string('worker_code')->unique();
            $table->string('name');
            $table->string('contact')->nullable();
            $table->foreignId('trade_id')->nullable()->constrained('trades')->nullOnDelete();
            $table->date('join_date')->nullable();
            $table->string('status')->default('active'); // active, inactive
            $table->text('payment_details')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('wage_rates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->string('rate_type')->default('Daily'); // Daily, Hourly, Monthly
            $table->decimal('rate_amount', 15, 2)->default(0.00);
            $table->date('valid_from');
            $table->date('valid_to')->nullable();
            $table->foreignId('project_override_id')->nullable()->constrained('projects')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('worker_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('work_type')->nullable();
            $table->timestamps();
        });

        Schema::create('work_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('worker_id')->constrained('workers')->cascadeOnDelete();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->date('work_date');
            $table->decimal('hours', 5, 2)->default(8.00);
            $table->decimal('days', 5, 2)->default(1.00);
            $table->string('attendance_state')->default('Present'); // Present, Half Day, Absent, Leave
            $table->decimal('overtime_hours', 5, 2)->default(0.00);
            $table->decimal('overtime_amount', 15, 2)->default(0.00);
            $table->string('state')->default('Confirmed'); // Draft, Confirmed
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_logs');
        Schema::dropIfExists('worker_assignments');
        Schema::dropIfExists('wage_rates');
        Schema::dropIfExists('workers');
    }
};
