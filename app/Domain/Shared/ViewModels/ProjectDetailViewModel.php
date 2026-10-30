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
            'workLogs.worker.trade',
            'workLogs.worker.wageRates',
            'payrollAllocations.earning.worker.trade',
            'invoices',
            'receipts.invoice',
        ]);
    }

    public function project(): array
    {
        // Map payroll allocations by worker_id for exact reconciled wage totals
        $allocatedByWorker = [];
        foreach ($this->project->payrollAllocations as $pa) {
            $wid = $pa->earning?->worker_id;
            if ($wid) {
                $allocatedByWorker[$wid] = ($allocatedByWorker[$wid] ?? 0.0) + (float)$pa->allocated_amount;
            }
        }

        // Group work logs by worker to build the Worker Wages & Attendance Summary
        $workerGroups = $this->project->workLogs
            ->whereIn('attendance_state', ['Present', 'Half Day'])
            ->groupBy('worker_id');

        $workerWagesSummary = [];
        foreach ($workerGroups as $workerId => $logs) {
            $firstLog = $logs->first();
            $worker = $firstLog?->worker;
            if (!$worker) {
                continue;
            }

            $daysWorked = round((float)$logs->sum('days'), 2);
            $hoursWorked = round((float)$logs->sum('hours') + (float)$logs->sum('overtime_hours'), 2);
            $latestDate = $logs->max('work_date')?->toDateString() ?? now()->toDateString();
            $effectiveRateObj = $worker->getEffectiveRate($latestDate, $this->project->id);
            $dailyRate = $effectiveRateObj ? (float)$effectiveRateObj->rate_amount : 0.0;

            $totalWages = isset($allocatedByWorker[$workerId])
                ? round($allocatedByWorker[$workerId], 2)
                : round($daysWorked * $dailyRate, 2);

            $workerWagesSummary[] = [
                'worker_id' => (int)$workerId,
                'worker_code' => $worker->worker_code,
                'worker_name' => $worker->name,
                'days_worked' => $daysWorked,
                'hours_worked' => $hoursWorked,
                'daily_rate' => $dailyRate,
                'total_wages' => $totalWages,
            ];
        }

        // Also include assigned workers who haven't logged attendance yet
        $assigned = $this->project->workerAssignments()->with('worker')->get();
        foreach ($assigned as $assignment) {
            $worker = $assignment->worker;
            if (! $worker || isset($workerGroups[$worker->id])) {
                continue;
            }

            $effectiveRateObj = $worker->getEffectiveRate(now()->toDateString(), $this->project->id);
            $dailyRate = $effectiveRateObj ? (float)$effectiveRateObj->rate_amount : 0.0;

            $workerWagesSummary[] = [
                'worker_id' => (int)$worker->id,
                'worker_code' => $worker->worker_code,
                'worker_name' => $worker->name,
                'days_worked' => 0.0,
                'hours_worked' => 0.0,
                'daily_rate' => $dailyRate,
                'total_wages' => 0.0,
            ];
        }

        // Sort workers by highest days worked descending, then name
        usort($workerWagesSummary, function ($a, $b) {
            if ($b['days_worked'] !== $a['days_worked']) {
                return $b['days_worked'] <=> $a['days_worked'];
            }
            return strcmp($a['worker_name'], $b['worker_name']);
        });

        $workLogsFormatted = $this->project->workLogs
            ->sortByDesc('work_date')
            ->values()
            ->map(fn($log) => [
                'id' => $log->id,
                'work_date' => $log->work_date?->toDateString(),
                'worker_code' => $log->worker?->worker_code ?? '—',
                'worker_name' => $log->worker?->name ?? 'Unknown',
                'attendance_state' => $log->attendance_state,
                'days' => (float)$log->days,
                'hours' => (float)$log->hours,
                'overtime_hours' => (float)$log->overtime_hours,
                'state' => $log->state,
            ])
            ->toArray();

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
            'worker_wages_summary' => $workerWagesSummary,
            'work_logs' => $workLogsFormatted,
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
