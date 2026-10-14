<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_code')->unique();
            $table->foreignId('client_id')->constrained('clients')->cascadeOnDelete();
            $table->string('title');
            $table->string('category')->nullable(); // Residential, Commercial, Renovation, Interior Fitting
            $table->text('site_address')->nullable();
            $table->date('planned_start_date')->nullable();
            $table->date('planned_end_date')->nullable();
            $table->date('actual_start_date')->nullable();
            $table->date('actual_end_date')->nullable();
            $table->decimal('contract_amount', 15, 2)->default(0.00);
            $table->string('status')->default('Draft'); // Draft, Quoted, Approved, Active, On Hold, Completed, Closed, Cancelled
            $table->string('priority')->default('Medium'); // Low, Medium, High
            $table->string('internal_contact')->nullable();
            $table->unsignedTinyInteger('progress_percent')->default(0); // 0 to 100
            $table->text('description')->nullable();
            $table->text('closure_notes')->nullable();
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

        Schema::create('project_variations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('variation_code');
            $table->text('description');
            $table->decimal('variation_amount', 15, 2)->default(0.00); // positive or negative
            $table->string('state')->default('Draft'); // Draft, Approved, Rejected
            $table->date('decision_date')->nullable();
            $table->timestamps();
        });

        Schema::create('project_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->date('due_date')->nullable();
            $table->string('status')->default('Pending'); // Pending, In Progress, Completed
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->string('assignee')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_tasks');
        Schema::dropIfExists('project_variations');
        Schema::dropIfExists('project_budgets');
        Schema::dropIfExists('projects');
    }
};
