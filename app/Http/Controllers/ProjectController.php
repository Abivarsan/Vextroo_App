<?php

namespace App\Http\Controllers;

use App\Domain\Projects\Actions\CreateProjectAction;
use App\Domain\Projects\Actions\CreateVariationAction;
use App\Domain\Projects\Actions\SaveProjectTaskAction;
use App\Domain\Projects\Actions\UpdateProjectAction;
use App\Domain\Projects\Requests\StoreBudgetRequest;
use App\Domain\Projects\Requests\StoreProjectRequest;
use App\Domain\Projects\Requests\StoreTaskRequest;
use App\Domain\Projects\Requests\StoreVariationRequest;
use App\Domain\Projects\Requests\UpdateProjectRequest;
use App\Domain\Projects\Requests\UpdateTaskRequest;
use App\Domain\Shared\ViewModels\ProjectDetailViewModel;
use App\Models\Client;
use App\Models\ExpenseCategory;
use App\Models\Project;
use App\Models\ProjectBudget;
use App\Models\ProjectTask;
use App\Models\Worker;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
                'site_address' => $p->site_address,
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
        $workers = Worker::where('status', 'active')
            ->with(['wageRates' => fn($q) => $q->whereNull('project_override_id')->latest('valid_from')])
            ->orderBy('name')
            ->get()
            ->map(fn($w) => [
                'id' => $w->id,
                'worker_code' => $w->worker_code,
                'name' => $w->name,
                'contact' => $w->contact,
                'rate_amount' => $w->wageRates->first() ? (float)$w->wageRates->first()->rate_amount : 0.0,
                'rate_type' => $w->wageRates->first() ? $w->wageRates->first()->rate_type : 'Daily',
            ]);

        $nextNum = Project::withTrashed()->count() + 1;
        $suggestedCode = 'PRJ-' . str_pad((string)$nextNum, 4, '0', STR_PAD_LEFT);

        return Inertia::render('Projects/Create', [
            'clients' => $clients,
            'categories' => $categories,
            'workers' => $workers,
            'suggestedCode' => $suggestedCode,
        ]);
    }

    public function store(StoreProjectRequest $request, CreateProjectAction $action): RedirectResponse
    {
        $project = $action->execute($request->validated());

        return redirect()->route('projects.show', $project->id)
            ->with('success', "Project {$project->project_code} created successfully.");
    }

    public function show(Project $project): Response
    {
        return Inertia::render('Projects/Show', new ProjectDetailViewModel($project));
    }

    public function update(UpdateProjectRequest $request, Project $project, UpdateProjectAction $action): RedirectResponse
    {
        $action->execute($project, $request->validated());

        return back()->with('success', 'Project updated successfully.');
    }

    public function storeVariation(
        StoreVariationRequest $request,
        Project $project,
        CreateVariationAction $action
    ): RedirectResponse {
        $variation = $action->execute($project, $request->validated());

        return back()->with('success', "Variation {$variation->variation_code} recorded.");
    }

    public function storeBudget(StoreBudgetRequest $request, Project $project): RedirectResponse
    {
        $validated = $request->validated();

        ProjectBudget::updateOrCreate(
            ['project_id' => $project->id, 'category_id' => $validated['category_id']],
            ['budget_amount' => $validated['budget_amount'], 'effective_date' => now()->toDateString()]
        );

        return back()->with('success', 'Category budget updated.');
    }

    public function storeTask(
        StoreTaskRequest $request,
        Project $project,
        SaveProjectTaskAction $action
    ): RedirectResponse {
        $action->create($project, $request->validated(), $request->user()?->id);

        return back()->with('success', 'Task added successfully.');
    }

    public function updateTask(
        UpdateTaskRequest $request,
        Project $project,
        ProjectTask $task,
        SaveProjectTaskAction $action
    ): RedirectResponse {
        $action->update($task, $request->validated(), $request->user()?->id);

        return back()->with('success', 'Task updated successfully.');
    }

    public function destroyTask(
        Project $project,
        ProjectTask $task,
        SaveProjectTaskAction $action
    ): RedirectResponse {
        $action->delete($task);

        return back()->with('success', 'Task deleted successfully.');
    }
}
