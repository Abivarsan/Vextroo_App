<?php

namespace App\Services;

use App\Models\AuditEvent;
use App\Models\PayrollAllocation;
use App\Models\PayrollEarning;
use App\Models\PayrollPeriod;
use App\Models\WageAdvance;
use App\Models\Worker;
use App\Models\WorkLog;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class PayrollCalculationService
{
    /**
     * Generate or recalculate a monthly payroll run for a given month and year.
     *
     * @throws InvalidArgumentException if the period is locked.
     */
    public function calculateMonthlyRun(int $month, int $year): PayrollPeriod
    {
        return DB::transaction(function () use ($month, $year) {
            $period = PayrollPeriod::firstOrCreate(
                ['month' => $month, 'year' => $year],
                ['status' => 'Open']
            );

            if ($period->isLocked()) {
                throw new InvalidArgumentException("Cannot recalculate locked payroll period {$period->period_name}. Use adjustments.");
            }

            // Clear previous open draft earnings & allocations for this period
            $period->earnings()->delete();

            $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth()->toDateString();
            $endDate = Carbon::createFromDate($year, $month, 1)->endOfMonth()->toDateString();

            // Fetch all active or worked workers in this month
            $workers = Worker::whereHas('workLogs', function ($q) use ($startDate, $endDate) {
                $q->whereDate('work_date', '>=', $startDate)
                  ->whereDate('work_date', '<=', $endDate)
                  ->where('state', 'Confirmed');
            })->orWhere(function ($q) {
                $q->where('status', 'active');
            })->get();

            foreach ($workers as $worker) {
                $this->calculateWorkerEarningForPeriod($period, $worker, $startDate, $endDate);
            }

            $period->update([
                'calculated_at' => now(),
            ]);

            AuditEvent::log('calculated', 'PayrollPeriod', $period->id, null, [
                'period' => $period->period_name,
                'worker_count' => $workers->count(),
            ]);

            return $period->fresh(['earnings.allocations', 'earnings.worker']);
        });
    }

    /**
     * Calculate individual worker's earnings and project allocations for the period.
     */
    protected function calculateWorkerEarningForPeriod(
        PayrollPeriod $period,
        Worker $worker,
        string $startDate,
        string $endDate
    ): ?PayrollEarning {
        $logs = WorkLog::where('worker_id', $worker->id)
            ->whereDate('work_date', '>=', $startDate)
            ->whereDate('work_date', '<=', $endDate)
            ->where('state', 'Confirmed')
            ->get();

        $rate = $worker->getEffectiveRate($startDate);
        if (!$rate && $logs->isEmpty()) {
            return null; // Worker has no rate and no work this month
        }

        $rateType = $rate ? $rate->rate_type : 'Daily';
        $rateAmount = $rate ? (float)$rate->rate_amount : 0.00;

        $payableDays = 0.0;
        $payableHours = 0.0;
        $basePay = 0.0;
        $overtimePay = 0.0;
        $projectAllocations = []; // [project_id => amount]

        if ($rateType === 'Daily') {
            // Group logs by work_date to handle multi-project day splits (UAT-04)
            $logsByDate = $logs->groupBy('work_date');

            foreach ($logsByDate as $date => $dayLogs) {
                $firstLog = $dayLogs->first();
                $attendance = $firstLog->attendance_state;

                if (in_array($attendance, ['Absent', 'Leave'])) {
                    continue; // No daily pay for Absent/Leave
                }

                $dayFraction = $attendance === 'Half Day' ? 0.5 : 1.0;
                $dailyBase = round($rateAmount * $dayFraction, 2);
                $payableDays += $dayFraction;
                $basePay += $dailyBase;

                // Overtime on this day
                $dayOt = $dayLogs->sum('overtime_amount');
                $overtimePay += $dayOt;

                // Split daily base across projects worked on this date by hours
                $totalHoursOnDate = (float)$dayLogs->sum('hours');
                foreach ($dayLogs as $log) {
                    $pid = $log->project_id;
                    $payableHours += (float)$log->hours;

                    $share = $totalHoursOnDate > 0
                        ? ($log->hours / $totalHoursOnDate)
                        : (1.0 / $dayLogs->count());

                    $allocatedDayBase = round($dailyBase * $share, 2);
                    $allocatedOt = (float)$log->overtime_amount;
                    $totalAllocated = $allocatedDayBase + $allocatedOt;

                    $projectAllocations[$pid] = ($projectAllocations[$pid] ?? 0.0) + $totalAllocated;
                }
            }
        } elseif ($rateType === 'Hourly') {
            foreach ($logs as $log) {
                if (in_array($log->attendance_state, ['Absent', 'Leave'])) {
                    continue;
                }

                $hrs = (float)$log->hours;
                $logRate = $worker->getEffectiveRate($log->work_date, $log->project_id)?->rate_amount ?? $rateAmount;
                $earned = round($hrs * (float)$logRate, 2);
                $ot = (float)$log->overtime_amount;

                $payableHours += $hrs;
                $payableDays += round($hrs / 8.0, 2);
                $basePay += $earned;
                $overtimePay += $ot;

                $pid = $log->project_id;
                $projectAllocations[$pid] = ($projectAllocations[$pid] ?? 0.0) + ($earned + $ot);
            }
        } elseif ($rateType === 'Monthly') {
            // Monthly salaried worker (UAT-05)
            $basePay = $rateAmount;
            $overtimePay = $logs->sum('overtime_amount');
            $payableDays = 30.0;
            $payableHours = $logs->sum('hours');

            $totalHours = (float)$logs->sum('hours');
            if ($totalHours > 0) {
                foreach ($logs->groupBy('project_id') as $pid => $pLogs) {
                    $pHours = (float)$pLogs->sum('hours');
                    $share = $pHours / $totalHours;
                    $projectAllocations[$pid] = round(($basePay + $overtimePay) * $share, 2);
                }
            } else {
                // If no project logs, allocated to unassigned / overhead
                $projectAllocations[null] = $basePay + $overtimePay;
            }
        }

        $grossEarning = round($basePay + $overtimePay, 2);

        // Calculate and apply pending advances (UAT-06)
        $pendingAdvances = WageAdvance::where('worker_id', $worker->id)
            ->whereIn('state', ['Pending', 'Partially Applied'])
            ->whereDate('advance_date', '<=', $endDate)
            ->get();

        $appliedAdvances = 0.0;
        foreach ($pendingAdvances as $adv) {
            $rem = (float)$adv->remaining_balance;
            $canApply = min($rem, max(0, $grossEarning - $appliedAdvances));
            if ($canApply > 0) {
                $appliedAdvances += $canApply;
                $adv->update([
                    'applied_amount' => $adv->applied_amount + $canApply,
                    'state' => ($adv->applied_amount + $canApply >= (float)$adv->amount) ? 'Applied' : 'Partially Applied',
                ]);
            }
        }

        $netPayable = round($grossEarning - $appliedAdvances, 2);

        $earning = PayrollEarning::create([
            'period_id' => $period->id,
            'worker_id' => $worker->id,
            'rate_type' => $rateType,
            'rate_applied' => $rateAmount,
            'payable_days' => round($payableDays, 2),
            'payable_hours' => round($payableHours, 2),
            'base_pay' => $basePay,
            'overtime_pay' => $overtimePay,
            'bonus_pay' => 0.00,
            'deduction_amount' => 0.00,
            'gross_earning' => $grossEarning,
            'applied_advances' => $appliedAdvances,
            'payouts_settled' => 0.00,
            'net_payable' => $netPayable,
        ]);

        // Create project allocations summing to 100% of gross earnings
        foreach ($projectAllocations as $pid => $amt) {
            PayrollAllocation::create([
                'earning_id' => $earning->id,
                'project_id' => !empty($pid) ? (int)$pid : null,
                'allocated_amount' => round($amt, 2),
                'basis' => !empty($pid) ? 'confirmed_logs' : 'unassigned_overhead',
            ]);
        }

        return $earning;
    }

    /**
     * Lock a payroll period.
     */
    public function lockPeriod(PayrollPeriod $period, int $userId): void
    {
        $period->update([
            'status' => 'Locked',
            'locked_at' => now(),
            'locked_by' => $userId,
        ]);

        AuditEvent::log('locked', 'PayrollPeriod', $period->id, null, [
            'period' => $period->period_name,
            'locked_by' => $userId,
        ]);
    }
}
