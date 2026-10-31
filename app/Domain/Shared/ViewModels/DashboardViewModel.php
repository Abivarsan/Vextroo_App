<?php

namespace App\Domain\Shared\ViewModels;

use App\Domain\Shared\Helpers\CurrencyMath;
use App\Models\Client;
use App\Models\Expense;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\ProjectTask;
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardViewModel extends ViewModel
{
    protected ?Request $request;

    public function __construct(?Request $request = null)
    {
        $this->request = $request;
    }
    public function metrics(): array
    {
        $projects = Project::with(['variations', 'expenseAllocations.expense', 'payrollAllocations', 'receipts'])->get();
        $activeProjects = $projects->whereIn('status', ['Active', 'Approved'])->count();
        $totalProjects = $projects->count();

        $totalRcv = (float)$projects->sum(fn($p) => $p->revised_contract_value);
        $totalDirectCost = (float)$projects->sum(fn($p) => $p->direct_cost);
        $totalReceipts = (float)$projects->sum(fn($p) => $p->total_receipts);
        $indicativeGrossProfit = CurrencyMath::sub($totalRcv, $totalDirectCost);

        $overdueTasks = ProjectTask::where('status', '!=', 'Completed')
            ->whereDate('due_date', '<', now()->toDateString())
            ->count();

        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;
        $currentPeriod = PayrollPeriod::where('month', $currentMonth)
            ->where('year', $currentYear)
            ->first();

        return [
            'active_projects' => $activeProjects,
            'total_projects' => $totalProjects,
            'total_rcv' => CurrencyMath::round($totalRcv),
            'total_direct_cost' => CurrencyMath::round($totalDirectCost),
            'total_receipts' => CurrencyMath::round($totalReceipts),
            'indicative_profit' => CurrencyMath::round($indicativeGrossProfit),
            'overdue_tasks' => $overdueTasks,
            'payroll_period_status' => $currentPeriod ? $currentPeriod->status : 'Uncalculated',
        ];
    }

    public function clients(): array
    {
        return Client::where('status', 'active')
            ->select('id', 'name')
            ->orderBy('name')
            ->get()
            ->toArray();
    }

    public function filters(): array
    {
        return [
            'status' => $this->request?->query('status', '') ?? '',
            'client_id' => $this->request?->query('client_id', '') ?? '',
            'search' => $this->request?->query('search', '') ?? '',
        ];
    }

    public function projects(): array
    {
        $query = Project::with(['client', 'variations', 'expenseAllocations.expense', 'payrollAllocations', 'receipts']);

        if ($this->request?->filled('status')) {
            $query->where('status', $this->request->query('status'));
        }

        if ($this->request?->filled('client_id')) {
            $query->where('client_id', $this->request->query('client_id'));
        }

        if ($this->request?->filled('search')) {
            $search = $this->request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('project_code', 'like', "%{$search}%")
                  ->orWhere('site_address', 'like', "%{$search}%")
                  ->orWhereHas('client', function ($cq) use ($search) {
                      $cq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        return $query->latest()
            ->get()
            ->map(function ($p) {
                $rcv = $p->revised_contract_value;
                $directCost = $p->direct_cost;
                $profit = CurrencyMath::round(CurrencyMath::sub($rcv, $directCost));
                $margin = $rcv > 0 ? CurrencyMath::percent($profit, $rcv) : null;

                return [
                    'id' => $p->id,
                    'project_code' => $p->project_code,
                    'title' => $p->title,
                    'client_name' => $p->client?->name,
                    'site_address' => $p->site_address,
                    'status' => $p->status,
                    'progress_percent' => $p->progress_percent,
                    'revised_contract_value' => $rcv,
                    'direct_cost' => $directCost,
                    'indicative_profit' => $profit,
                    'margin_percent' => $margin,
                ];
            })
            ->toArray();
    }

    public function activeProjects(): array
    {
        return $this->projects();
    }

    public function recentProjects(): array
    {
        return Project::with(['client', 'variations', 'expenseAllocations.expense', 'payrollAllocations'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($p) {
                $rcv = $p->revised_contract_value;
                $directCost = $p->direct_cost;
                $profit = CurrencyMath::round(CurrencyMath::sub($rcv, $directCost));
                $margin = $rcv > 0 ? CurrencyMath::percent($profit, $rcv) : null;

                return [
                    'id' => $p->id,
                    'project_code' => $p->project_code,
                    'title' => $p->title,
                    'client_name' => $p->client?->name,
                    'site_address' => $p->site_address,
                    'status' => $p->status,
                    'progress_percent' => $p->progress_percent,
                    'revised_contract_value' => $rcv,
                    'direct_cost' => $directCost,
                    'indicative_profit' => $profit,
                    'margin_percent' => $margin,
                ];
            })
            ->toArray();
    }

    public function recentExpenses(): array
    {
        return Expense::with(['vendor', 'allocations.project', 'settlements'])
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
            ])
            ->toArray();
    }
}
