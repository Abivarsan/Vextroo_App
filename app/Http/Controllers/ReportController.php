<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\PayrollAllocation;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\Project;
use App\Models\Vendor;
use App\Models\Worker;
use App\Models\WorkLog;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $reportCode = $request->get('code', 'R01');
        $projectId = $request->get('project_id');
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->endOfMonth()->toDateString());

        $reportData = $this->generateReportData($reportCode, $projectId, $startDate, $endDate);
        $projects = Project::select('id', 'title', 'project_code')->get();

        return Inertia::render('Reports/Index', [
            'reportCode' => $reportCode,
            'reportData' => $reportData,
            'projects' => $projects,
            'filters' => [
                'code' => $reportCode,
                'project_id' => $projectId ? (int)$projectId : null,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $reportCode = $request->get('code', 'R01');
        $projectId = $request->get('project_id');
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->endOfMonth()->toDateString());

        $reportData = $this->generateReportData($reportCode, $projectId, $startDate, $endDate);
        $filename = "vextroo-report-{$reportCode}-" . date('Ymd-His') . ".csv";

        return response()->streamDownload(function () use ($reportData) {
            $handle = fopen('php://output', 'w');
            if (!empty($reportData['columns'])) {
                fputcsv($handle, array_column($reportData['columns'], 'label'));
            }
            if (!empty($reportData['rows'])) {
                foreach ($reportData['rows'] as $row) {
                    $values = [];
                    foreach ($reportData['columns'] as $col) {
                        $values[] = $row[$col['key']] ?? '';
                    }
                    fputcsv($handle, $values);
                }
            }
            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    protected function generateReportData(string $code, ?string $projectId, string $startDate, string $endDate): array
    {
        switch ($code) {
            case 'R02': // Project Financial Statement
                return $this->getProjectFinancialStatement($projectId);

            case 'R03': // All-project profitability
                return $this->getAllProjectProfitability();

            case 'R04': // Monthly company expenses
                return $this->getMonthlyCompanyExpenses($startDate, $endDate);

            case 'R05': // Worker monthly payroll
                return $this->getWorkerMonthlyPayroll($startDate, $endDate);

            case 'R06': // Project-wise wage register
                return $this->getProjectWiseWageRegister($projectId);

            case 'R07': // Worker attendance timesheet
                return $this->getWorkerAttendanceTimesheet($projectId, $startDate, $endDate);

            case 'R08': // Client billing and receipts
                return $this->getClientBillingAndReceipts($projectId);

            case 'R09': // Supplier payment status
                return $this->getSupplierPaymentStatus($startDate, $endDate);

            case 'R10': // Project activity audit
                return $this->getProjectActivityAudit($projectId);

            case 'R11': // Cost and budget variance
                return $this->getCostAndBudgetVariance($projectId);

            case 'R12': // Cash movement register
                return $this->getCashMovementRegister($projectId, $startDate, $endDate);

            case 'R01': // Executive dashboard summary
            default:
                return $this->getExecutiveSummary($startDate, $endDate);
        }
    }

    protected function getExecutiveSummary(string $startDate, string $endDate): array
    {
        $projects = Project::all();
        $rows = $projects->map(fn($p) => [
            'code' => $p->project_code,
            'title' => $p->title,
            'client' => $p->client?->name ?? 'N/A',
            'status' => $p->status,
            'rcv' => number_format($p->revised_contract_value, 2),
            'direct_cost' => number_format($p->direct_cost, 2),
            'receipts' => number_format($p->total_receipts, 2),
            'profit' => number_format($p->indicative_gross_profit, 2),
            'margin' => $p->indicative_gross_margin_percent !== null ? $p->indicative_gross_margin_percent . '%' : 'N/A',
        ])->toArray();

        return [
            'title' => 'R01: Executive Overview Report',
            'columns' => [
                ['key' => 'code', 'label' => 'Project Code'],
                ['key' => 'title', 'label' => 'Title'],
                ['key' => 'client', 'label' => 'Client'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'rcv', 'label' => 'Revised Contract (LKR)'],
                ['key' => 'direct_cost', 'label' => 'Direct Cost (LKR)'],
                ['key' => 'receipts', 'label' => 'Receipts (LKR)'],
                ['key' => 'profit', 'label' => 'Indicative Profit (LKR)'],
                ['key' => 'margin', 'label' => 'Margin %'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getProjectFinancialStatement(?string $projectId): array
    {
        $project = $projectId ? Project::find($projectId) : Project::first();
        if (!$project) {
            return ['title' => 'R02: Project Financial Statement', 'columns' => [], 'rows' => []];
        }

        $rows = [
            ['metric' => 'Original Contract Amount', 'value' => number_format((float)$project->contract_amount, 2)],
            ['metric' => 'Approved Variations', 'value' => number_format($project->variations()->where('state', 'Approved')->sum('variation_amount'), 2)],
            ['metric' => 'Revised Contract Value (RCV)', 'value' => number_format($project->revised_contract_value, 2)],
            ['metric' => 'Posted Non-Labour Expenses', 'value' => number_format($project->non_labour_incurred_cost, 2)],
            ['metric' => 'Earned Labour Wages', 'value' => number_format($project->earned_labour_cost, 2)],
            ['metric' => 'Total Project Direct Cost', 'value' => number_format($project->direct_cost, 2)],
            ['metric' => 'Indicative Gross Profit', 'value' => number_format($project->indicative_gross_profit, 2)],
            ['metric' => 'Indicative Gross Margin %', 'value' => ($project->indicative_gross_margin_percent ?? 'N/A') . '%'],
            ['metric' => 'Client Receipts Received', 'value' => number_format($project->total_receipts, 2)],
            ['metric' => 'Client Contract Balance Due', 'value' => number_format($project->contract_balance, 2)],
        ];

        return [
            'title' => "R02: Financial Statement - {$project->project_code} ({$project->title})",
            'columns' => [
                ['key' => 'metric', 'label' => 'Financial Metric'],
                ['key' => 'value', 'label' => 'Amount (LKR)'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getAllProjectProfitability(): array
    {
        $rows = Project::all()->map(fn($p) => [
            'code' => $p->project_code,
            'title' => $p->title,
            'rcv' => number_format($p->revised_contract_value, 2),
            'material_cost' => number_format($p->non_labour_incurred_cost, 2),
            'labour_cost' => number_format($p->earned_labour_cost, 2),
            'direct_cost' => number_format($p->direct_cost, 2),
            'profit' => number_format($p->indicative_gross_profit, 2),
            'margin' => ($p->indicative_gross_margin_percent ?? 'N/A') . '%',
        ])->toArray();

        return [
            'title' => 'R03: All-Project Profitability Statement',
            'columns' => [
                ['key' => 'code', 'label' => 'Project Code'],
                ['key' => 'title', 'label' => 'Project Title'],
                ['key' => 'rcv', 'label' => 'Revised Contract (LKR)'],
                ['key' => 'material_cost', 'label' => 'Non-Labour Cost (LKR)'],
                ['key' => 'labour_cost', 'label' => 'Labour Cost (LKR)'],
                ['key' => 'direct_cost', 'label' => 'Total Direct Cost (LKR)'],
                ['key' => 'profit', 'label' => 'Indicative Profit (LKR)'],
                ['key' => 'margin', 'label' => 'Gross Margin %'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getMonthlyCompanyExpenses(string $startDate, string $endDate): array
    {
        $allocations = ExpenseAllocation::with(['expense.vendor', 'project', 'category'])
            ->whereHas('expense', fn($q) => $q->where('state', 'Posted')->whereDate('expense_date', '>=', $startDate)->whereDate('expense_date', '<=', $endDate))
            ->get();

        $rows = $allocations->map(fn($a) => [
            'date' => $a->expense->expense_date->toDateString(),
            'code' => $a->expense->expense_code,
            'vendor' => $a->expense->vendor?->name ?? 'Ad-hoc',
            'category' => $a->category->name,
            'target' => $a->is_overhead ? 'Company Overhead' : ($a->project?->project_code ?? 'Unallocated'),
            'description' => $a->description,
            'amount' => number_format((float)$a->line_total, 2),
        ])->toArray();

        return [
            'title' => 'R04: Monthly Company Expenses Register',
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'code', 'label' => 'Expense Code'],
                ['key' => 'vendor', 'label' => 'Vendor'],
                ['key' => 'category', 'label' => 'Category'],
                ['key' => 'target', 'label' => 'Project / Overhead'],
                ['key' => 'description', 'label' => 'Description'],
                ['key' => 'amount', 'label' => 'Line Total (LKR)'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getWorkerMonthlyPayroll(string $startDate, string $endDate): array
    {
        $earnings = PayrollEarning::with(['worker.trade', 'period'])->get();
        $rows = $earnings->map(fn($e) => [
            'period' => $e->period->period_name,
            'worker' => "{$e->worker->name} ({$e->worker->worker_code})",
            'trade' => $e->worker->trade?->name ?? 'General',
            'base' => number_format((float)$e->base_pay, 2),
            'overtime' => number_format((float)$e->overtime_pay, 2),
            'gross' => number_format((float)$e->gross_earning, 2),
            'advance' => number_format((float)$e->applied_advances, 2),
            'net' => number_format((float)$e->net_payable, 2),
            'paid' => number_format((float)$e->payouts_settled, 2),
            'due' => number_format($e->outstanding_due, 2),
        ])->toArray();

        return [
            'title' => 'R05: Worker Monthly Payroll Register',
            'columns' => [
                ['key' => 'period', 'label' => 'Period'],
                ['key' => 'worker', 'label' => 'Worker'],
                ['key' => 'trade', 'label' => 'Trade'],
                ['key' => 'base', 'label' => 'Base Pay (LKR)'],
                ['key' => 'overtime', 'label' => 'Overtime (LKR)'],
                ['key' => 'gross', 'label' => 'Gross Earning (LKR)'],
                ['key' => 'advance', 'label' => 'Advances Applied (LKR)'],
                ['key' => 'net', 'label' => 'Net Payable (LKR)'],
                ['key' => 'paid', 'label' => 'Payouts Made (LKR)'],
                ['key' => 'due', 'label' => 'Balance Due (LKR)'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getProjectWiseWageRegister(?string $projectId): array
    {
        $query = PayrollAllocation::with(['earning.worker', 'earning.period', 'project']);
        if ($projectId) {
            $query->where('project_id', $projectId);
        }

        $rows = $query->get()->map(fn($a) => [
            'period' => $a->earning->period->period_name,
            'project' => $a->project?->project_code ?? 'Overhead',
            'worker' => $a->earning->worker->name,
            'basis' => $a->basis,
            'amount' => number_format((float)$a->allocated_amount, 2),
        ])->toArray();

        return [
            'title' => 'R06: Project-Wise Wage Cost Register',
            'columns' => [
                ['key' => 'period', 'label' => 'Wage Period'],
                ['key' => 'project', 'label' => 'Allocated Project'],
                ['key' => 'worker', 'label' => 'Worker'],
                ['key' => 'basis', 'label' => 'Allocation Basis'],
                ['key' => 'amount', 'label' => 'Cost Allocated (LKR)'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getWorkerAttendanceTimesheet(?string $projectId, string $startDate, string $endDate): array
    {
        $query = WorkLog::with(['worker.trade', 'project'])
            ->whereDate('work_date', '>=', $startDate)
            ->whereDate('work_date', '<=', $endDate);

        if ($projectId) {
            $query->where('project_id', $projectId);
        }

        $rows = $query->get()->map(fn($l) => [
            'date' => $l->work_date->toDateString(),
            'worker' => $l->worker->name,
            'trade' => $l->worker->trade?->name,
            'project' => $l->project->project_code,
            'state' => $l->attendance_state,
            'hours' => $l->hours,
            'overtime' => $l->overtime_hours,
        ])->toArray();

        return [
            'title' => 'R07: Worker Attendance and Timesheet Register',
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'worker', 'label' => 'Worker'],
                ['key' => 'trade', 'label' => 'Trade'],
                ['key' => 'project', 'label' => 'Project'],
                ['key' => 'state', 'label' => 'Attendance State'],
                ['key' => 'hours', 'label' => 'Hours'],
                ['key' => 'overtime', 'label' => 'Overtime (Hrs)'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getClientBillingAndReceipts(?string $projectId): array
    {
        $query = ClientInvoice::with(['project.client', 'receipts']);
        if ($projectId) {
            $query->where('project_id', $projectId);
        }

        $rows = $query->get()->map(fn($inv) => [
            'number' => $inv->invoice_number,
            'project' => $inv->project->project_code,
            'client' => $inv->project->client?->name,
            'date' => $inv->issue_date->toDateString(),
            'amount' => number_format((float)$inv->amount, 2),
            'paid' => number_format($inv->paid_amount, 2),
            'balance' => number_format($inv->balance_due, 2),
            'status' => $inv->status,
        ])->toArray();

        return [
            'title' => 'R08: Client Billing and Collections Register',
            'columns' => [
                ['key' => 'number', 'label' => 'Invoice #'],
                ['key' => 'project', 'label' => 'Project Code'],
                ['key' => 'client', 'label' => 'Client'],
                ['key' => 'date', 'label' => 'Issue Date'],
                ['key' => 'amount', 'label' => 'Billed Amount (LKR)'],
                ['key' => 'paid', 'label' => 'Cash Received (LKR)'],
                ['key' => 'balance', 'label' => 'Balance Due (LKR)'],
                ['key' => 'status', 'label' => 'Status'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getSupplierPaymentStatus(string $startDate, string $endDate): array
    {
        $expenses = Expense::with(['vendor', 'settlements'])->get();
        $rows = $expenses->map(fn($e) => [
            'code' => $e->expense_code,
            'vendor' => $e->vendor?->name ?? 'Ad-hoc',
            'date' => $e->expense_date->toDateString(),
            'total' => number_format((float)$e->total_amount, 2),
            'settled' => number_format($e->settled_amount, 2),
            'outstanding' => number_format($e->outstanding_balance, 2),
            'status' => $e->payment_status,
        ])->toArray();

        return [
            'title' => 'R09: Supplier & Subcontractor Payables Status',
            'columns' => [
                ['key' => 'code', 'label' => 'Expense Code'],
                ['key' => 'vendor', 'label' => 'Vendor / Subcontractor'],
                ['key' => 'date', 'label' => 'Bill Date'],
                ['key' => 'total', 'label' => 'Total Incurred (LKR)'],
                ['key' => 'settled', 'label' => 'Cash Settled (LKR)'],
                ['key' => 'outstanding', 'label' => 'Payable Balance (LKR)'],
                ['key' => 'status', 'label' => 'Payment Status'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getProjectActivityAudit(?string $projectId): array
    {
        $query = AuditEvent::with('actor')->latest('created_at')->take(50);
        $rows = $query->get()->map(fn($a) => [
            'time' => $a->created_at->toDateTimeString(),
            'actor' => $a->actor?->name ?? 'System',
            'action' => strtoupper($a->action),
            'entity' => "{$a->entity_type} #{$a->entity_id}",
            'ip' => $a->ip_address,
        ])->toArray();

        return [
            'title' => 'R10: Operational Activity & Audit Feed',
            'columns' => [
                ['key' => 'time', 'label' => 'Timestamp'],
                ['key' => 'actor', 'label' => 'User / Actor'],
                ['key' => 'action', 'label' => 'Action'],
                ['key' => 'entity', 'label' => 'Target Record'],
                ['key' => 'ip', 'label' => 'IP Address'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getCostAndBudgetVariance(?string $projectId): array
    {
        $project = $projectId ? Project::find($projectId) : Project::first();
        if (!$project) {
            return ['title' => 'R11: Cost and Budget Variance', 'columns' => [], 'rows' => []];
        }

        $categories = ExpenseCategory::all();
        $rows = $categories->map(function ($cat) use ($project) {
            $budget = (float)($project->budgets()->where('category_id', $cat->id)->first()?->budget_amount ?? 0);
            $actual = (float)$project->expenseAllocations()
                ->where('category_id', $cat->id)
                ->whereHas('expense', fn($q) => $q->where('state', 'Posted'))
                ->sum('line_total');

            $variance = $budget - $actual;

            return [
                'category' => $cat->name,
                'budget' => number_format($budget, 2),
                'actual' => number_format($actual, 2),
                'variance' => number_format($variance, 2),
                'status' => $variance < 0 ? 'Overrun' : 'Within Budget',
            ];
        })->toArray();

        return [
            'title' => "R11: Cost & Budget Variance - {$project->project_code}",
            'columns' => [
                ['key' => 'category', 'label' => 'Cost Category'],
                ['key' => 'budget', 'label' => 'Planned Budget (LKR)'],
                ['key' => 'actual', 'label' => 'Actual Cost (LKR)'],
                ['key' => 'variance', 'label' => 'Variance (LKR)'],
                ['key' => 'status', 'label' => 'Status'],
            ],
            'rows' => $rows,
        ];
    }

    protected function getCashMovementRegister(?string $projectId, string $startDate, string $endDate): array
    {
        $receipts = ClientReceipt::where('state', 'Confirmed')->get()->map(fn($r) => [
            'date' => $r->receipt_date->toDateString(),
            'type' => 'Cash In (Client Receipt)',
            'ref' => $r->reference ?? "Receipt #{$r->id}",
            'amount' => '+' . number_format((float)$r->amount, 2),
        ]);

        return [
            'title' => 'R12: Cash Movement Register',
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'type', 'label' => 'Transaction Type'],
                ['key' => 'ref', 'label' => 'Reference'],
                ['key' => 'amount', 'label' => 'Cash Movement (LKR)'],
            ],
            'rows' => $receipts->toArray(),
        ];
    }
}
