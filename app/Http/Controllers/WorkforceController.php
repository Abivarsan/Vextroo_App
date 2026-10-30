<?php

namespace App\Http\Controllers;

use App\Domain\Workforce\Actions\RecordAttendanceBulkAction;
use App\Domain\Workforce\Actions\RegisterWorkerAction;
use App\Domain\Workforce\Actions\UpdateWorkerAction;
use App\Domain\Workforce\Requests\StoreAttendanceBulkRequest;
use App\Domain\Workforce\Requests\StoreWorkerRequest;
use App\Domain\Workforce\Requests\UpdateWorkerRequest;
use App\Models\AuditEvent;
use App\Models\Project;
use App\Models\Trade;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WorkforceController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Worker::with(['trade', 'wageRates' => fn($q) => $q->latest('valid_from')]);

        if ($request->filled('trade_id')) {
            $query->where('trade_id', $request->trade_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('worker_code', 'like', "%{$search}%")
                  ->orWhere('contact', 'like', "%{$search}%");
            });
        }

        $workers = $query->paginate(20)->withQueryString()
            ->through(fn($w) => [
                'id' => $w->id,
                'worker_code' => $w->worker_code,
                'name' => $w->name,
                'contact' => $w->contact,
                'trade' => $w->trade?->name,
                'status' => $w->status,
                'join_date' => $w->join_date?->toDateString(),
                'payment_details' => $w->payment_details,
                'notes' => $w->notes,
                'latest_rate' => $w->wageRates->first() ? [
                    'rate_type' => $w->wageRates->first()->rate_type,
                    'rate_amount' => (float)$w->wageRates->first()->rate_amount,
                ] : null,
            ]);

        $trades = Trade::where('status', 'active')->select('id', 'name')->get();

        $nextNum = Worker::withTrashed()->count() + 1;
        $suggestedCode = 'WRK-' . str_pad((string)$nextNum, 4, '0', STR_PAD_LEFT);

        return Inertia::render('Workforce/Index', [
            'workers' => $workers,
            'trades' => $trades,
            'suggestedCode' => $suggestedCode,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function store(StoreWorkerRequest $request, RegisterWorkerAction $action): RedirectResponse
    {
        $worker = $action->execute($request->validated());

        return back()->with('success', "Worker {$worker->name} registered with {$request->validated('rate_type')} rate.");
    }

    public function update(
        UpdateWorkerRequest $request,
        Worker $worker,
        UpdateWorkerAction $action
    ): RedirectResponse {
        $action->execute($worker, $request->validated());

        return back()->with('success', "Worker {$worker->name} updated successfully.");
    }

    public function updateStatus(Request $request, Worker $worker): RedirectResponse
    {
        $newStatus = $worker->status === 'active' ? 'inactive' : 'active';
        $worker->update(['status' => $newStatus]);
        AuditEvent::log('updated', 'Worker', $worker->id, null, ['status' => $newStatus]);

        return back()->with('success', "Worker status updated to {$newStatus}.");
    }

    public function attendanceIndex(Request $request): Response
    {
        $selectedDate = $request->get('date', now()->toDateString());
        $selectedProjectId = $request->get('project_id');

        $projects = Project::whereIn('status', ['Active', 'Approved'])->select('id', 'title', 'project_code')->get();
        $workers = Worker::where('status', 'active')->with('trade')->orderBy('name')->get();

        $existingLogsQuery = WorkLog::with(['worker.trade', 'project'])
            ->whereDate('work_date', $selectedDate);

        if ($selectedProjectId) {
            $existingLogsQuery->where('project_id', $selectedProjectId);
        }

        $existingLogs = $existingLogsQuery->get();

        return Inertia::render('Workforce/Attendance', [
            'selectedDate' => $selectedDate,
            'selectedProjectId' => $selectedProjectId ? (int)$selectedProjectId : null,
            'projects' => $projects,
            'workers' => $workers,
            'existingLogs' => $existingLogs,
        ]);
    }

    public function storeAttendanceBulk(
        StoreAttendanceBulkRequest $request,
        RecordAttendanceBulkAction $action
    ): RedirectResponse {
        $savedCount = $action->execute($request->validated());

        return back()->with('success', "{$savedCount} daily attendance records confirmed.");
    }
}
