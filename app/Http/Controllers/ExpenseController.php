<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\Document;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use App\Models\ExpenseCategory;
use App\Models\ExpenseSettlement;
use App\Models\Project;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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

    public function create(): Response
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
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'expense_code' => ['required', 'string', 'unique:expenses,expense_code'],
            'expense_date' => ['required', 'date'],
            'vendor_id' => ['nullable', 'exists:vendors,id'],
            'vendor_name_adhoc' => ['nullable', 'string', 'max:255'],
            'state' => ['required', 'string', 'in:Draft,Posted'],
            'invoice_no' => ['nullable', 'string', 'max:100'],
            'tax_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'receipt_file' => ['nullable', 'file', 'mimes:jpeg,png,jpg,pdf', 'max:10240'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.project_id' => ['nullable', 'exists:projects,id'],
            'lines.*.category_id' => ['required', 'exists:expense_categories,id'],
            'lines.*.description' => ['nullable', 'string'],
            'lines.*.quantity' => ['required', 'numeric', 'min:0.01'],
            'lines.*.unit_price' => ['required', 'numeric', 'min:0'],
            'lines.*.is_overhead' => ['boolean'],
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $totalAmount = 0.0;
            $lineTotals = [];

            foreach ($validated['lines'] as $line) {
                $subtotal = round($line['quantity'] * $line['unit_price'], 2);
                $lineTotals[] = $subtotal;
                $totalAmount += $subtotal;
            }

            $tax = (float)($validated['tax_amount'] ?? 0.0);
            $totalWithTax = round($totalAmount + $tax, 2);

            $expense = Expense::create([
                'expense_code' => $validated['expense_code'],
                'expense_date' => $validated['expense_date'],
                'vendor_id' => $validated['vendor_id'] ?? null,
                'vendor_name_adhoc' => $validated['vendor_name_adhoc'] ?? null,
                'state' => $validated['state'],
                'total_amount' => $totalWithTax,
                'tax_amount' => $tax,
                'invoice_no' => $validated['invoice_no'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'created_by' => Auth::id(),
            ]);

            foreach ($validated['lines'] as $i => $line) {
                ExpenseAllocation::create([
                    'expense_id' => $expense->id,
                    'project_id' => !empty($line['is_overhead']) ? null : ($line['project_id'] ?? null),
                    'category_id' => $line['category_id'],
                    'description' => $line['description'] ?? null,
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'line_total' => $lineTotals[$i],
                    'is_overhead' => !empty($line['is_overhead']),
                ]);
            }

            // Upload document receipt if present
            if ($request->hasFile('receipt_file')) {
                $file = $request->file('receipt_file');
                $path = $file->store('receipts', 'public');

                Document::create([
                    'parent_type' => 'Expense',
                    'parent_id' => $expense->id,
                    'file_path' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_type' => $file->getClientMimeType(),
                    'file_size' => $file->getSize(),
                    'uploaded_by' => Auth::id(),
                ]);
            }

            AuditEvent::log('created', 'Expense', $expense->id, null, $expense->toArray());

            return redirect()->route('expenses.show', $expense->id)
                ->with('success', "Expense {$expense->expense_code} recorded.");
        });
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

    public function post(Expense $expense): RedirectResponse
    {
        if ($expense->state === 'Voided') {
            return back()->with('error', 'Cannot post a voided expense.');
        }

        $before = $expense->toArray();
        $expense->update(['state' => 'Posted']);
        AuditEvent::log('posted', 'Expense', $expense->id, $before, $expense->fresh()->toArray());

        return back()->with('success', "Expense {$expense->expense_code} posted to project costs.");
    }

    public function void(Request $request, Expense $expense): RedirectResponse
    {
        $validated = $request->validate([
            'void_reason' => ['required', 'string', 'min:5'],
        ]);

        $before = $expense->toArray();
        $expense->update([
            'state' => 'Voided',
            'void_reason' => $validated['void_reason'],
            'voided_at' => now(),
            'voided_by' => Auth::id(),
        ]);

        AuditEvent::log('voided', 'Expense', $expense->id, $before, $expense->fresh()->toArray());

        return back()->with('success', "Expense {$expense->expense_code} has been voided.");
    }

    public function storeSettlement(Request $request, Expense $expense): RedirectResponse
    {
        $validated = $request->validate([
            'payment_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'method' => ['required', 'string', 'in:Cash,Bank Transfer,Cheque'],
            'reference' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $outstanding = $expense->outstanding_balance;
        if ($validated['amount'] > $outstanding) {
            return back()->with('error', "Payment amount exceeds outstanding expense balance of LKR {$outstanding}.");
        }

        $settlement = $expense->settlements()->create([
            'payment_date' => $validated['payment_date'],
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'reference' => $validated['reference'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'state' => 'Confirmed',
            'created_by' => Auth::id(),
        ]);

        AuditEvent::log('paid', 'ExpenseSettlement', $settlement->id, null, $settlement->toArray());

        return back()->with('success', "Payment settlement of LKR {$settlement->amount} recorded.");
    }
}
