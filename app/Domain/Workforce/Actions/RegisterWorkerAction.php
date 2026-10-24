<?php

namespace App\Domain\Workforce\Actions;

use App\Models\AuditEvent;
use App\Models\WageRate;
use App\Models\Worker;
use Illuminate\Support\Facades\DB;

final class RegisterWorkerAction
{
    public function execute(array $data): Worker
    {
        return DB::transaction(function () use ($data) {
            $worker = Worker::create([
                'worker_code' => $data['worker_code'],
                'name' => $data['name'],
                'contact' => $data['contact'] ?? null,
                'trade_id' => $data['trade_id'] ?? null,
                'join_date' => $data['join_date'] ?? now()->toDateString(),
                'status' => 'active',
                'payment_details' => $data['payment_details'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            WageRate::create([
                'worker_id' => $worker->id,
                'rate_type' => $data['rate_type'],
                'rate_amount' => $data['rate_amount'],
                'valid_from' => $data['join_date'] ?? now()->toDateString(),
            ]);

            AuditEvent::log('created', 'Worker', $worker->id, null, $worker->toArray());

            return $worker;
        });
    }
}
