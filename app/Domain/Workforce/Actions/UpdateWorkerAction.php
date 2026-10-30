<?php

namespace App\Domain\Workforce\Actions;

use App\Models\AuditEvent;
use App\Models\WageRate;
use App\Models\Worker;
use Illuminate\Support\Facades\DB;

final class UpdateWorkerAction
{
    public function execute(Worker $worker, array $data): Worker
    {
        return DB::transaction(function () use ($worker, $data) {
            $oldAttributes = $worker->toArray();

            $worker->update([
                'name' => trim($data['name']),
                'contact' => $data['contact'] ?? null,
                'join_date' => $data['join_date'] ?? $worker->join_date,
                'payment_details' => $data['payment_details'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            // Update or create base wage rate (where project_override_id is null)
            $rateType = $data['rate_type'] ?? 'Daily';
            $rateAmount = (float)($data['rate_amount'] ?? 0);

            $baseRate = $worker->wageRates()
                ->whereNull('project_override_id')
                ->latest('valid_from')
                ->first();

            if ($baseRate) {
                $baseRate->update([
                    'rate_type' => $rateType,
                    'rate_amount' => $rateAmount,
                ]);
            } else {
                WageRate::create([
                    'worker_id' => $worker->id,
                    'rate_type' => $rateType,
                    'rate_amount' => $rateAmount,
                    'valid_from' => $worker->join_date ?? now()->toDateString(),
                ]);
            }

            AuditEvent::log('updated', 'Worker', $worker->id, $oldAttributes, $worker->fresh()->toArray());

            return $worker;
        });
    }
}
