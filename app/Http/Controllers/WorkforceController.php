<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\Project;
use App\Models\Trade;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
            'filters' => $request->only(['trade_id', 'status', 'search']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'worker_code' => ['required', 'string', 'unique:workers,worker_code'],
            'name' => ['required', 'string', 'max:255'],
            'contact' => ['nullable', 'string', 'max:50'],
            'trade_id' => ['nullable', 'exists:trades,id'],
            'join_date' => ['nullable', 'date'],
            'rate_type' => ['required', 'string', 'in:Daily,Hourly,Monthly'],
            'rate_amount' => ['required', 'numeric', 'min:0'],
            'payment_details' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        return DB::transaction(function () use ($validated) {
            $worker = Worker::create([
                'worker_code' => $validated['worker_code'],
                'name' => $validated['name'],
                'contact' => $validated['contact'] ?? null,
                'trade_id' => $validated['trade_id'] ?? null,
                'join_date' => $validated['join_date'] ?? now()->toDateString(),
                'status' => 'active',
                'payment_details' => $validated['payment_details'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            WageRate::create([
                'worker_id' => $worker->id,
                'rate_type' => $validated['rate_type'],
                'rate_amount' => $validated['rate_amount'],
                'valid_from' => $validated['join_date'] ?? now()->toDateString(),
            ]);

            AuditEvent::log('created', 'Worker', $worker->id, null, $worker->toArray());

            return back()->with('success', "Worker {$worker->name} registered with {$validated['rate_type']} rate.");
        });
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

    public function storeAttendanceBulk(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'work_date' => ['required', 'date'],
            'project_id' => ['required', 'exists:projects,id'],
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.worker_id' => ['required', 'exists:workers,id'],
            'entries.*.attendance_state' => ['required', 'string', 'in:Present,Half Day,Absent,Leave'],
            'entries.*.hours' => ['required', 'numeric', 'min:0', 'max:24'],
            'entries.*.overtime_hours' => ['nullable', 'numeric', 'min:0', 'max:12'],
            'entries.*.notes' => ['nullable', 'string'],
        ]);

        $savedCount = 0;
        $overtimeMultiplier = (float)(\App\Models\SystemSetting::get('overtime_multiplier', 1.5));

        DB::transaction(function () use ($validated, &$savedCount, $overtimeMultiplier) {
            foreach ($validated['entries'] as $entry) {
                $worker = Worker::find($entry['worker_id']);
                $rate = $worker->getEffectiveRate($validated['work_date'], $validated['project_id']);

                $otHours = (float)($entry['overtime_hours'] ?? 0);
                $otAmount = 0.0;
                if ($otHours > 0 && $rate) {
                    $hourlyBase = $rate->rate_type === 'Hourly'
                        ? (float)$rate->rate_amount
                        : ((float)$rate->rate_amount / 8.0);
                    $otAmount = round($otHours * $hourlyBase * $overtimeMultiplier, 2);
                }

                $days = $entry['attendance_state'] === 'Present' ? 1.0 : ($entry['attendance_state'] === 'Half Day' ? 0.5 : 0.0);

                WorkLog::updateOrCreate(
                    [
                        'worker_id' => $entry['worker_id'],
                        'project_id' => $validated['project_id'],
                        'work_date' => $validated['work_date'],
                    ],
                    [
                        'hours' => $entry['hours'],
                        'days' => $days,
                        'attendance_state' => $entry['attendance_state'],
                        'overtime_hours' => $otHours,
                        'overtime_amount' => $otAmount,
                        'state' => 'Confirmed',
                        'notes' => $entry['notes'] ?? null,
                    ]
                );
                $savedCount++;
            }
        });

        return back()->with('success', "{$savedCount} daily attendance records confirmed.");
    }
}
