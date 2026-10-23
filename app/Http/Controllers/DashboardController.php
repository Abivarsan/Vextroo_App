<?php

namespace App\Http\Controllers;

use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\PayrollAllocation;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\ProjectTask;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        // RCV and metrics across all projects
        $projects = Project::with(['variations', 'expenseAllocations.expense', 'payrollAllocations', 'receipts'])->get();
        $activeProjects = $projects->whereIn('status', ['Active', 'Approved'])->count();
        $totalProjects = $projects->count();

        $totalRcv = $projects->sum(fn($p) => $p->revised_contract_value);
        $totalDirectCost = $projects->sum(fn($p) => $p->direct_cost);
        $totalReceipts = $projects->sum(fn($p) => $p->total_receipts);
        $indicativeGrossProfit = $totalRcv - $totalDirectCost;

        // Overdue tasks
        $overdueTasks = ProjectTask::where('status', '!=', 'Completed')
            ->whereDate('due_date', '<', now()->toDateString())
            ->count();

        // Current month payroll status
        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;
        $currentPeriod = PayrollPeriod::where('month', $currentMonth)
            ->where('year', $currentYear)
            ->first();

        // Recent projects with eager loading
        $recentProjects = Project::with(['client', 'variations', 'expenseAllocations.expense', 'payrollAllocations'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($p) {
                $rcv = $p->revised_contract_value;
                $directCost = $p->direct_cost;
                $profit = round($rcv - $directCost, 2);
                $margin = $rcv > 0 ? round(($profit / $rcv) * 100, 2) : null;

                return [
                    'id' => $p->id,
                    'project_code' => $p->project_code,
                    'title' => $p->title,
                    'client_name' => $p->client?->name,
                    'status' => $p->status,
                    'progress_percent' => $p->progress_percent,
                    'revised_contract_value' => $rcv,
                    'direct_cost' => $directCost,
                    'indicative_profit' => $profit,
                    'margin_percent' => $margin,
                ];
            });

        // Recent expenses
        $recentExpenses = Expense::with(['vendor', 'allocations.project', 'settlements'])
            ->latest('expense_date')
            ->take(5)
            ->get()
            ->map(fn($e) => [
                'id' => $e->id,
                'expense_code' => $e->expense_code,
                'expense_date' => $e->expense_date->toDateString(),
                'vendor_name' => $e->vendor?->name ?? $e->vendor_name_adhoc ?? 'Ad-hoc',
                'state' => $e->state,
                'total_amount' => (float)$e->total_amount,
                'payment_status' => $e->payment_status,
            ]);

        return Inertia::render('Dashboard', [
            'metrics' => [
                'active_projects' => $activeProjects,
                'total_projects' => $totalProjects,
                'total_rcv' => round($totalRcv, 2),
                'total_direct_cost' => round($totalDirectCost, 2),
                'total_receipts' => round($totalReceipts, 2),
                'indicative_profit' => round($indicativeGrossProfit, 2),
                'overdue_tasks' => $overdueTasks,
                'payroll_period_status' => $currentPeriod ? $currentPeriod->status : 'Uncalculated',
            ],
            'recentProjects' => $recentProjects,
            'recentExpenses' => $recentExpenses,
        ]);
    }
}
