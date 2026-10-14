<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('client_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->string('invoice_number')->unique();
            $table->date('issue_date');
            $table->date('due_date')->nullable();
            $table->decimal('amount', 15, 2)->default(0.00);
            $table->string('status')->default('Sent'); // Draft, Sent, Paid, Partially Paid, Voided
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('client_receipts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('client_invoices')->nullOnDelete();
            $table->date('receipt_date');
            $table->decimal('amount', 15, 2)->default(0.00);
            $table->string('method')->default('Bank Transfer'); // Cash, Bank Transfer, Cheque
            $table->string('reference')->nullable();
            $table->text('notes')->nullable();
            $table->string('state')->default('Confirmed'); // Confirmed, Voided
            $table->text('void_reason')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('parent_type'); // Project, Expense, Worker, Invoice, Receipt
            $table->unsignedBigInteger('parent_id');
            $table->string('file_path');
            $table->string('file_name');
            $table->string('file_type')->nullable(); // image/png, application/pdf
            $table->unsignedBigInteger('file_size')->default(0);
            $table->text('description')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['parent_type', 'parent_id']);
        });

        Schema::create('audit_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action'); // created, updated, posted, voided, paid, locked, closed
            $table->string('entity_type'); // Project, Expense, Worker, WorkLog, Payroll, etc.
            $table->unsignedBigInteger('entity_id');
            $table->longText('before_state')->nullable(); // JSON representation
            $table->longText('after_state')->nullable(); // JSON representation
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_events');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('client_receipts');
        Schema::dropIfExists('client_invoices');
    }
};
