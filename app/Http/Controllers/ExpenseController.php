<?php

namespace App\Http\Controllers;

use App\Domain\Expenses\Actions\CreateExpenseAction;
use App\Domain\Expenses\Actions\PostExpenseAction;
use App\Domain\Expenses\Actions\SettleExpenseAction;
use App\Domain\Expenses\Actions\VoidExpenseAction;
use App\Domain\Expenses\Requests\SettleExpenseRequest;
use App\Domain\Expenses\Requests\StoreExpenseRequest;
use App\Domain\Expenses\Requests\VoidExpenseRequest;
use App\Models\Document;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Expense::with(['vendor', 'allocations.project', 'allocations.category', 'settlements']);

        if ($request->filled('state')) {
            $query->where('state', $request->state);
        }

        if ($request->filled('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }

        if ($request->filled('project_id')) {
            $query->whereHas('allocations', function ($q) use ($request) {
                $q->where('project_id', $request->project_id);
            });
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('expense_code', 'like', "%{$search}%")
                  ->orWhere('invoice_no', 'like', "%{$search}%")
                  ->orWhere('vendor_name_adhoc', 'like', "%{$search}%");
            });
        }

        $expenses = $query->latest('expense_date')->paginate(15)->withQueryString()
            ->through(fn($e) => [
                'id' => $e->id,
                'expense_code' => $e->expense_code,
                'expense_date' => $e->expense_date->toDateString(),
                'vendor_name' => $e->vendor?->name ?? $e->vendor_name_adhoc ?? 'Ad-hoc',
                'state' => $e->state,
                'total_amount' => (float)$e->total_amount,
                'settled_amount' => $e->settled_amount,
                'outstanding_balance' => $e->outstanding_balance,
                'payment_status' => $e->payment_status,
                'allocations_count' => $e->allocations->count(),
            ]);

        $projects = Project::whereIn('status', ['Active', 'Approved'])->select('id', 'title', 'project_code')->get();
        $vendors = Vendor::where('status', 'active')->select('id', 'name')->get();

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'projects' => $projects,
            'vendors' => $vendors,
            'filters' => $request->only(['state', 'vendor_id', 'project_id', 'search']),
        ]);
    }

    public function create(Request $request): Response
    {
        $vendors = Vendor::where('status', 'active')->get();
        $projects = Project::whereIn('status', ['Active', 'Approved', 'Draft'])->get();
        $categories = ExpenseCategory::where('status', 'active')->get();

        $nextNum = Expense::withTrashed()->count() + 1;
        $suggestedCode = 'EXP-' . str_pad((string)$nextNum, 5, '0', STR_PAD_LEFT);

        return Inertia::render('Expenses/Create', [
            'vendors' => $vendors,
            'projects' => $projects,
            'categories' => $categories,
            'suggestedCode' => $suggestedCode,
            'selectedProjectId' => $request->query('project_id') ? (int)$request->query('project_id') : null,
        ]);
    }

    public function store(StoreExpenseRequest $request, CreateExpenseAction $action): RedirectResponse
    {
        $expense = $action->execute(
            $request->validated(),
            $request->file('receipt_file'),
            (int)$request->user()->id
        );

        return redirect()->route('expenses.show', $expense->id)
            ->with('success', "Expense {$expense->expense_code} recorded.");
    }

    public function show(Expense $expense): Response
    {
        $expense->load([
            'vendor',
            'creator',
            'voidedByUser',
            'allocations.project',
            'allocations.category',
            'settlements.creator',
        ]);

        $documents = Document::where('parent_type', 'Expense')
            ->where('parent_id', $expense->id)
            ->get();

        return Inertia::render('Expenses/Show', [
            'expense' => [
                'id' => $expense->id,
                'expense_code' => $expense->expense_code,
                'expense_date' => $expense->expense_date->toDateString(),
                'state' => $expense->state,
                'total_amount' => (float)$expense->total_amount,
                'tax_amount' => (float)$expense->tax_amount,
                'invoice_no' => $expense->invoice_no,
                'notes' => $expense->notes,
                'void_reason' => $expense->void_reason,
                'voided_at' => $expense->voided_at?->toDateTimeString(),
                'vendor' => $expense->vendor,
                'vendor_name_adhoc' => $expense->vendor_name_adhoc,
                'creator_name' => $expense->creator?->name,
                'voided_by_name' => $expense->voidedByUser?->name,
                'settled_amount' => $expense->settled_amount,
                'outstanding_balance' => $expense->outstanding_balance,
                'payment_status' => $expense->payment_status,
                'allocations' => $expense->allocations,
                'settlements' => $expense->settlements,
                'documents' => $documents,
            ],
        ]);
    }

    public function post(Expense $expense, PostExpenseAction $action): RedirectResponse
    {
        $action->execute($expense);

        return back()->with('success', "Expense {$expense->expense_code} posted to project costs.");
    }

    public function void(VoidExpenseRequest $request, Expense $expense, VoidExpenseAction $action): RedirectResponse
    {
        $action->execute($expense, $request->validated('void_reason'), (int)$request->user()->id);

        return back()->with('success', "Expense {$expense->expense_code} has been voided.");
    }

    public function storeSettlement(
        SettleExpenseRequest $request,
        Expense $expense,
        SettleExpenseAction $action
    ): RedirectResponse {
        $settlement = $action->execute($expense, $request->validated(), (int)$request->user()->id);

        return back()->with('success', "Payment settlement of £{$settlement->amount} recorded.");
    }
}
