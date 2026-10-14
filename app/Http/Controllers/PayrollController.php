<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\WageAdvance;
use App\Models\WageSettlement;
use App\Models\Worker;
use App\Services\PayrollCalculationService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PayrollController extends Controller
{
    protected PayrollCalculationService $payrollService;

    public function __construct(PayrollCalculationService $payrollService)
    {
        $this->payrollService = $payrollService;
    }

    public function index(): Response
    {
        $periods = PayrollPeriod::withCount('earnings')
            ->latest('year')
            ->latest('month')
            ->get()
            ->map(fn($p) => [
                'id' => $p->id,
                'period_name' => $p->period_name,
                'month' => $p->month,
                'year' => $p->year,
                'status' => $p->status,
                'calculated_at' => $p->calculated_at?->toDateTimeString(),
                'locked_at' => $p->locked_at?->toDateTimeString(),
                'worker_count' => $p->earnings_count,
                'total_gross' => (float)$p->earnings()->sum('gross_earning'),
                'total_advances' => (float)$p->earnings()->sum('applied_advances'),
                'total_net' => (float)$p->earnings()->sum('net_payable'),
                'total_paid' => (float)$p->earnings()->sum('payouts_settled'),
            ]);

        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;

        return Inertia::render('Payroll/Index', [
            'periods' => $periods,
            'defaultMonth' => $currentMonth,
            'defaultYear' => $currentYear,
        ]);
    }

    public function calculate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2020'],
        ]);

        try {
            $period = $this->payrollService->calculateMonthlyRun($validated['month'], $validated['year']);
            return redirect()->route('payroll.show', $period->id)
                ->with('success', "Payroll calculation for {$period->period_name} completed successfully.");
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function show(PayrollPeriod $period): Response
    {
        $period->load([
            'lockedByUser',
            'earnings.worker.trade',
            'earnings.allocations.project',
            'settlements.worker',
        ]);

        $earnings = $period->earnings->map(fn($e) => [
            'id' => $e->id,
            'worker_id' => $e->worker_id,
            'worker_code' => $e->worker->worker_code,
            'worker_name' => $e->worker->name,
            'trade' => $e->worker->trade?->name,
            'rate_type' => $e->rate_type,
            'rate_applied' => (float)$e->rate_applied,
            'payable_days' => (float)$e->payable_days,
            'payable_hours' => (float)$e->payable_hours,
            'base_pay' => (float)$e->base_pay,
            'overtime_pay' => (float)$e->overtime_pay,
            'gross_earning' => (float)$e->gross_earning,
            'applied_advances' => (float)$e->applied_advances,
            'net_payable' => (float)$e->net_payable,
            'payouts_settled' => (float)$e->payouts_settled,
            'outstanding_due' => $e->outstanding_due,
            'allocations' => $e->allocations->map(fn($a) => [
                'project_code' => $a->project?->project_code ?? 'Overhead',
                'project_title' => $a->project?->title ?? 'Unallocated',
                'allocated_amount' => (float)$a->allocated_amount,
            ]),
        ]);

        return Inertia::render('Payroll/Show', [
            'period' => [
                'id' => $period->id,
                'period_name' => $period->period_name,
                'month' => $period->month,
                'year' => $period->year,
                'status' => $period->status,
                'calculated_at' => $period->calculated_at?->toDateTimeString(),
                'locked_at' => $period->locked_at?->toDateTimeString(),
                'locked_by' => $period->lockedByUser?->name,
                'total_gross' => (float)$period->earnings->sum('gross_earning'),
                'total_advances' => (float)$period->earnings->sum('applied_advances'),
                'total_net' => (float)$period->earnings->sum('net_payable'),
                'total_paid' => (float)$period->earnings->sum('payouts_settled'),
            ],
            'earnings' => $earnings,
            'settlements' => $period->settlements,
        ]);
    }

    public function lock(PayrollPeriod $period): RedirectResponse
    {
        if ($period->isLocked()) {
            return back()->with('error', 'Period is already locked.');
        }

        $this->payrollService->lockPeriod($period, Auth::id());

        return back()->with('success', "Payroll period {$period->period_name} is now locked against modification.");
    }

    public function advancesIndex(): Response
    {
        $advances = WageAdvance::with(['worker.trade', 'creator'])
            ->latest('advance_date')
            ->paginate(20)
            ->through(fn($a) => [
                'id' => $a->id,
                'worker_code' => $a->worker->worker_code,
                'worker_name' => $a->worker->name,
                'trade' => $a->worker->trade?->name,
                'advance_date' => $a->advance_date->toDateString(),
                'amount' => (float)$a->amount,
                'applied_amount' => (float)$a->applied_amount,
                'remaining_balance' => $a->remaining_balance,
                'state' => $a->state,
                'notes' => $a->notes,
                'creator_name' => $a->creator?->name,
            ]);

        $workers = Worker::where('status', 'active')->select('id', 'name', 'worker_code')->get();

        return Inertia::render('Payroll/Advances', [
            'advances' => $advances,
            'workers' => $workers,
        ]);
    }

    public function storeAdvance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'worker_id' => ['required', 'exists:workers,id'],
            'advance_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1'],
            'notes' => ['nullable', 'string'],
        ]);

        $advance = WageAdvance::create([
            'worker_id' => $validated['worker_id'],
            'advance_date' => $validated['advance_date'],
            'amount' => $validated['amount'],
            'applied_amount' => 0.00,
            'state' => 'Pending',
            'notes' => $validated['notes'] ?? null,
            'created_by' => Auth::id(),
        ]);

        AuditEvent::log('created', 'WageAdvance', $advance->id, null, $advance->toArray());

        return back()->with('success', "Wage advance of LKR {$advance->amount} recorded.");
    }

    public function storeSettlement(Request $request, PayrollPeriod $period): RedirectResponse
    {
        $validated = $request->validate([
            'worker_id' => ['required', 'exists:workers,id'],
            'payment_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'method' => ['required', 'string', 'in:Cash,Bank Transfer,Cheque'],
            'reference' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $earning = PayrollEarning::where('period_id', $period->id)
            ->where('worker_id', $validated['worker_id'])
            ->firstOrFail();

        $settlement = WageSettlement::create([
            'worker_id' => $validated['worker_id'],
            'period_id' => $period->id,
            'payment_date' => $validated['payment_date'],
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'reference' => $validated['reference'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'created_by' => Auth::id(),
        ]);

        // Update settled total on the earning record
        $earning->update([
            'payouts_settled' => $earning->payouts_settled + $validated['amount'],
        ]);

        AuditEvent::log('paid', 'WageSettlement', $settlement->id, null, $settlement->toArray());

        return back()->with('success', "Wage payout of LKR {$settlement->amount} recorded.");
    }

    public function payslip(PayrollEarning $earning)
    {
        $earning->load(['period', 'worker.trade', 'allocations.project']);

        $pdf = Pdf::loadView('pdf.payslip', [
            'earning' => $earning,
            'period' => $earning->period,
            'worker' => $earning->worker,
            'allocations' => $earning->allocations,
        ]);

        return $pdf->download("payslip-{$earning->worker->worker_code}-{$earning->period->month}-{$earning->period->year}.pdf");
    }
}
