<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\Client;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\ProjectBudget;
use App\Models\ProjectTask;
use App\Models\ProjectVariation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Project::with(['client', 'variations', 'expenseAllocations.expense', 'payrollAllocations', 'receipts']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('project_code', 'like', "%{$search}%")
                  ->orWhere('site_address', 'like', "%{$search}%");
            });
        }

        $projects = $query->latest()->paginate(15)->withQueryString()
            ->through(fn($p) => [
                'id' => $p->id,
                'project_code' => $p->project_code,
                'title' => $p->title,
                'client' => $p->client ? ['id' => $p->client->id, 'name' => $p->client->name] : null,
                'status' => $p->status,
                'priority' => $p->priority,
                'progress_percent' => $p->progress_percent,
                'planned_end_date' => $p->planned_end_date?->toDateString(),
                'contract_amount' => (float)$p->contract_amount,
                'revised_contract_value' => $p->revised_contract_value,
                'direct_cost' => $p->direct_cost,
                'indicative_profit' => $p->indicative_gross_profit,
                'margin_percent' => $p->indicative_gross_margin_percent,
            ]);

        $clients = Client::where('status', 'active')->select('id', 'name')->get();

        return Inertia::render('Projects/Index', [
            'projects' => $projects,
            'clients' => $clients,
            'filters' => $request->only(['status', 'client_id', 'search']),
        ]);
    }

    public function create(): Response
    {
        $clients = Client::where('status', 'active')->select('id', 'name', 'client_code')->get();
        $categories = ExpenseCategory::where('status', 'active')->select('id', 'name')->get();

        // Suggest auto-generated code
        $nextNum = Project::withTrashed()->count() + 1;
        $suggestedCode = 'PRJ-' . str_pad((string)$nextNum, 4, '0', STR_PAD_LEFT);

        return Inertia::render('Projects/Create', [
            'clients' => $clients,
            'categories' => $categories,
            'suggestedCode' => $suggestedCode,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'project_code' => ['required', 'string', 'unique:projects,project_code'],
            'client_id' => ['required', 'exists:clients,id'],
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'site_address' => ['nullable', 'string'],
            'planned_start_date' => ['nullable', 'date'],
            'planned_end_date' => ['nullable', 'date'],
            'contract_amount' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'in:Draft,Quoted,Approved,Active,On Hold,Completed,Closed,Cancelled'],
            'priority' => ['required', 'string', 'in:Low,Medium,High'],
            'internal_contact' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ]);

        $project = Project::create($validated);

        AuditEvent::log('created', 'Project', $project->id, null, $project->toArray());

        return redirect()->route('projects.show', $project->id)
            ->with('success', "Project {$project->project_code} created successfully.");
    }

    public function show(Project $project): Response
    {
        $project->load([
            'client',
            'budgets.category',
            'variations',
            'tasks.completedByUser',
            'expenseAllocations.category',
            'expenseAllocations.expense.vendor',
            'invoices',
            'receipts.invoice',
        ]);

        $categories = ExpenseCategory::where('status', 'active')->get();
        $staffUsers = \App\Models\User::where('status', 'active')->select('id', 'name')->get();

        return Inertia::render('Projects/Show', [
            'project' => [
                'id' => $project->id,
                'project_code' => $project->project_code,
                'title' => $project->title,
                'category' => $project->category,
                'site_address' => $project->site_address,
                'planned_start_date' => $project->planned_start_date?->toDateString(),
                'planned_end_date' => $project->planned_end_date?->toDateString(),
                'actual_start_date' => $project->actual_start_date?->toDateString(),
                'actual_end_date' => $project->actual_end_date?->toDateString(),
                'contract_amount' => (float)$project->contract_amount,
                'revised_contract_value' => $project->revised_contract_value,
                'non_labour_incurred_cost' => $project->non_labour_incurred_cost,
                'earned_labour_cost' => $project->earned_labour_cost,
                'direct_cost' => $project->direct_cost,
                'indicative_profit' => $project->indicative_gross_profit,
                'margin_percent' => $project->indicative_gross_margin_percent,
                'total_receipts' => $project->total_receipts,
                'contract_balance' => $project->contract_balance,
                'status' => $project->status,
                'priority' => $project->priority,
                'progress_percent' => $project->progress_percent,
                'internal_contact' => $project->internal_contact,
                'description' => $project->description,
                'closure_notes' => $project->closure_notes,
                'client' => $project->client,
                'budgets' => $project->budgets,
                'variations' => $project->variations,
                'tasks' => $project->tasks->map(fn($t) => [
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
                'expense_allocations' => $project->expenseAllocations,
                'invoices' => $project->invoices,
                'receipts' => $project->receipts,
            ],
            'categories' => $categories,
            'staffUsers' => $staffUsers,
        ]);
    }

    public function update(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'site_address' => ['nullable', 'string'],
            'planned_start_date' => ['nullable', 'date'],
            'planned_end_date' => ['nullable', 'date'],
            'actual_start_date' => ['nullable', 'date'],
            'actual_end_date' => ['nullable', 'date'],
            'contract_amount' => ['required', 'numeric', 'min:0'],
            'status' => ['required', 'string', 'in:Draft,Quoted,Approved,Active,On Hold,Completed,Closed,Cancelled'],
            'priority' => ['required', 'string', 'in:Low,Medium,High'],
            'progress_percent' => ['required', 'integer', 'between:0,100'],
            'internal_contact' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ]);

        $before = $project->toArray();
        $project->update($validated);
        AuditEvent::log('updated', 'Project', $project->id, $before, $project->fresh()->toArray());

        return back()->with('success', 'Project updated successfully.');
    }

    public function storeVariation(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string'],
            'variation_amount' => ['required', 'numeric'],
            'state' => ['required', 'string', 'in:Draft,Approved,Rejected'],
            'decision_date' => ['nullable', 'date'],
        ]);

        $nextVar = $project->variations()->count() + 1;
        $code = "VAR-{$project->project_code}-" . str_pad((string)$nextVar, 2, '0', STR_PAD_LEFT);

        $variation = $project->variations()->create([
            'variation_code' => $code,
            'description' => $validated['description'],
            'variation_amount' => $validated['variation_amount'],
            'state' => $validated['state'],
            'decision_date' => $validated['decision_date'] ?? now()->toDateString(),
        ]);

        AuditEvent::log('created', 'ProjectVariation', $variation->id, null, $variation->toArray());

        return back()->with('success', "Variation {$code} recorded.");
    }

    public function storeBudget(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:expense_categories,id'],
            'budget_amount' => ['required', 'numeric', 'min:0'],
        ]);

        ProjectBudget::updateOrCreate(
            ['project_id' => $project->id, 'category_id' => $validated['category_id']],
            ['budget_amount' => $validated['budget_amount'], 'effective_date' => now()->toDateString()]
        );

        return back()->with('success', 'Category budget updated.');
    }

    public function storeTask(Request $request, Project $project): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'assignee' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'string', 'in:Pending,In Progress,Completed'],
            'progress_percent' => ['nullable', 'integer', 'between:0,100'],
        ]);

        $status = $validated['status'] ?? 'Pending';
        $progress = $validated['progress_percent'] ?? 0;
        $isCompleted = ($status === 'Completed' || $progress === 100);

        $task = $project->tasks()->create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'due_date' => $validated['due_date'] ?? null,
            'assignee' => $validated['assignee'] ?? null,
            'status' => $isCompleted ? 'Completed' : $status,
            'progress_percent' => $isCompleted ? 100 : $progress,
            'completed_at' => $isCompleted ? now() : null,
            'completed_by' => $isCompleted ? Auth::id() : null,
        ]);

        AuditEvent::log('created', 'ProjectTask', $task->id, null, $task->toArray());

        return back()->with('success', 'Task added successfully.');
    }

    public function updateTask(Request $request, Project $project, ProjectTask $task): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'assignee' => ['nullable', 'string', 'max:150'],
            'status' => ['required', 'string', 'in:Pending,In Progress,Completed'],
            'progress_percent' => ['required', 'integer', 'between:0,100'],
        ]);

        $before = $task->toArray();
        $isCompleted = ($validated['status'] === 'Completed' || $validated['progress_percent'] === 100);

        $updateData = [
            'status' => $isCompleted ? 'Completed' : $validated['status'],
            'progress_percent' => $isCompleted ? 100 : $validated['progress_percent'],
        ];

        if (isset($validated['name'])) {
            $updateData['name'] = $validated['name'];
        }
        if (array_key_exists('description', $validated)) {
            $updateData['description'] = $validated['description'];
        }
        if (array_key_exists('due_date', $validated)) {
            $updateData['due_date'] = $validated['due_date'];
        }
        if (array_key_exists('assignee', $validated)) {
            $updateData['assignee'] = $validated['assignee'];
        }

        if ($isCompleted && !$task->completed_at) {
            $updateData['completed_at'] = now();
            $updateData['completed_by'] = Auth::id();
        } elseif (!$isCompleted && $task->completed_at) {
            $updateData['completed_at'] = null;
            $updateData['completed_by'] = null;
        }

        $task->update($updateData);
        AuditEvent::log('updated', 'ProjectTask', $task->id, $before, $task->fresh()->toArray());

        return back()->with('success', 'Task updated successfully.');
    }

    public function destroyTask(Project $project, ProjectTask $task): RedirectResponse
    {
        $before = $task->toArray();
        $task->delete();
        AuditEvent::log('deleted', 'ProjectTask', $task->id, $before, null);

        return back()->with('success', 'Task deleted successfully.');
    }
}
