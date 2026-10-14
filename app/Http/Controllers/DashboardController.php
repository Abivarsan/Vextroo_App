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
        $activeProjects = Project::whereIn('status', ['Active', 'Approved'])->count();
        $totalProjects = Project::count();

        // RCV across all active projects
        $projects = Project::with(['variations', 'expenseAllocations.expense', 'payrollAllocations', 'receipts'])->get();
        $totalRcv = $projects->sum(fn($p) => $p->revised_contract_value);
        $totalDirectCost = $projects->sum(fn($p) => $p->direct_cost);
        $totalReceipts = $projects->sum(fn($p) => $p->total_receipts);
        $indicativeGrossProfit = $totalRcv - $totalDirectCost;

        // Overdue tasks
        $overdueTasks = ProjectTask::with('project')
            ->where('status', '!=', 'Completed')
            ->whereDate('due_date', '<', now()->toDateString())
            ->count();

        // Current month payroll status
        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;
        $currentPeriod = PayrollPeriod::where('month', $currentMonth)
            ->where('year', $currentYear)
            ->first();

        // Recent projects
        $recentProjects = Project::with('client')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn($p) => [
                'id' => $p->id,
                'project_code' => $p->project_code,
                'title' => $p->title,
                'client_name' => $p->client?->name,
                'status' => $p->status,
                'progress_percent' => $p->progress_percent,
                'revised_contract_value' => $p->revised_contract_value,
                'direct_cost' => $p->direct_cost,
                'indicative_profit' => $p->indicative_gross_profit,
                'margin_percent' => $p->indicative_gross_margin_percent,
            ]);

        // Recent expenses
        $recentExpenses = Expense::with(['vendor', 'allocations.project'])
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
