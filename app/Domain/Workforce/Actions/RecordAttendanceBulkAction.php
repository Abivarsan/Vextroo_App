<?php

namespace App\Domain\Workforce\Actions;

use App\Domain\Shared\Helpers\CurrencyMath;
use App\Models\SystemSetting;
use App\Models\Worker;
use App\Models\WorkLog;
use Illuminate\Support\Facades\DB;

final class RecordAttendanceBulkAction
{
    public function execute(array $data): int
    {
        $savedCount = 0;
        $overtimeMultiplier = (float)(SystemSetting::get('overtime_multiplier', 1.5));
        $workerIds = array_column($data['entries'], 'worker_id');
        $workers = Worker::whereIn('id', $workerIds)->get()->keyBy('id');

        DB::transaction(function () use ($data, &$savedCount, $overtimeMultiplier, $workers) {
            foreach ($data['entries'] as $entry) {
                $worker = $workers->get($entry['worker_id']);
                $rate = $worker?->getEffectiveRate($data['work_date'], $data['project_id']);

                $otHours = (float)($entry['overtime_hours'] ?? 0);
                $otAmount = 0.0;
                if ($otHours > 0 && $rate) {
                    $hourlyBase = $rate->rate_type === 'Hourly'
                        ? (float)$rate->rate_amount
                        : CurrencyMath::div($rate->rate_amount, 8.0);
                    $otAmount = CurrencyMath::round($otHours * $hourlyBase * $overtimeMultiplier);
                }

                $days = $entry['attendance_state'] === 'Present' ? 1.0 : ($entry['attendance_state'] === 'Half Day' ? 0.5 : 0.0);

                $attributes = [
                    'hours' => $entry['hours'],
                    'days' => $days,
                    'attendance_state' => $entry['attendance_state'],
                    'overtime_hours' => $otHours,
                    'overtime_amount' => $otAmount,
                    'state' => 'Confirmed',
                    'notes' => $entry['notes'] ?? null,
                ];

                $existingLog = WorkLog::where('worker_id', $entry['worker_id'])
                    ->where('project_id', $data['project_id'])
                    ->whereDate('work_date', $data['work_date'])
                    ->first();

                if ($existingLog) {
                    $existingLog->update($attributes);
                } else {
                    WorkLog::create(array_merge([
                        'worker_id' => $entry['worker_id'],
                        'project_id' => $data['project_id'],
                        'work_date' => $data['work_date'],
                    ], $attributes));
                }
                $savedCount++;
            }
        });

        return $savedCount;
    }
}
