<?php

namespace App\Domain\Shared\ViewModels;

use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\User;

class ProjectDetailViewModel extends ViewModel
{
    public function __construct(
        protected Project $project
    ) {
        $this->project->load([
            'client',
            'budgets.category',
            'variations',
            'tasks.completedByUser',
            'expenseAllocations.category',
            'expenseAllocations.expense.vendor',
            'invoices',
            'receipts.invoice',
        ]);
    }

    public function project(): array
    {
        return [
            'id' => $this->project->id,
            'project_code' => $this->project->project_code,
            'title' => $this->project->title,
            'category' => $this->project->category,
            'site_address' => $this->project->site_address,
            'planned_start_date' => $this->project->planned_start_date?->toDateString(),
            'planned_end_date' => $this->project->planned_end_date?->toDateString(),
            'actual_start_date' => $this->project->actual_start_date?->toDateString(),
            'actual_end_date' => $this->project->actual_end_date?->toDateString(),
            'contract_amount' => (float)$this->project->contract_amount,
            'revised_contract_value' => $this->project->revised_contract_value,
            'non_labour_incurred_cost' => $this->project->non_labour_incurred_cost,
            'earned_labour_cost' => $this->project->earned_labour_cost,
            'direct_cost' => $this->project->direct_cost,
            'indicative_profit' => $this->project->indicative_gross_profit,
            'margin_percent' => $this->project->indicative_gross_margin_percent,
            'total_receipts' => $this->project->total_receipts,
            'contract_balance' => $this->project->contract_balance,
            'status' => $this->project->status,
            'priority' => $this->project->priority,
            'progress_percent' => $this->project->progress_percent,
            'internal_contact' => $this->project->internal_contact,
            'description' => $this->project->description,
            'closure_notes' => $this->project->closure_notes,
            'client' => $this->project->client,
            'budgets' => $this->project->budgets,
            'variations' => $this->project->variations,
            'tasks' => $this->project->tasks->map(fn($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'description' => $t->description,
                'due_date' => $t->due_date?->toDateString(),
                'status' => $t->status,
                'progress_percent' => (int)$t->progress_percent,
                'assignee' => $t->assignee,
                'is_overdue' => $t->is_overdue,
                'days_overdue' => $t->days_overdue,
                'completed_at' => $t->completed_at?->format('M d, Y'),
                'completed_by_name' => $t->completedByUser?->name,
            ]),
            'expense_allocations' => $this->project->expenseAllocations,
            'invoices' => $this->project->invoices,
            'receipts' => $this->project->receipts,
        ];
    }

    public function categories(): array
    {
        return ExpenseCategory::where('status', 'active')->get()->toArray();
    }

    public function staffUsers(): array
    {
        return User::where('status', 'active')->select('id', 'name')->get()->toArray();
    }
}
