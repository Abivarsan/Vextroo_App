<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Client;
use App\Models\Project;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkerAssignment;
use Illuminate\Support\Facades\DB;

final class CreateProjectAction
{
    public function execute(array $data): Project
    {
        return DB::transaction(function () use ($data) {
            if (empty($data['client_id']) && ! empty($data['new_client_name'])) {
                $nextNumber = Client::withTrashed()->count() + 1;
                $clientCode = 'CLI-' . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
                while (Client::withTrashed()->where('client_code', $clientCode)->exists()) {
                    $nextNumber++;
                    $clientCode = 'CLI-' . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);
                }

                $client = Client::create([
                    'client_code' => $clientCode,
                    'name' => trim($data['new_client_name']),
                    'status' => 'active',
                ]);

                $data['client_id'] = $client->id;
            }

            unset($data['new_client_name']);

            $workersData = $data['workers'] ?? [];
            unset($data['workers']);

            $project = Project::create($data);

            foreach ($workersData as $entry) {
                $mode = $entry['mode'] ?? 'existing';
                $rateType = $entry['rate_type'] ?? 'Daily';
                $rateAmount = (float)($entry['rate_amount'] ?? 0);
                $startDate = $project->planned_start_date ? $project->planned_start_date->toDateString() : now()->toDateString();

                $workerId = null;

                if ($mode === 'new') {
                    $trimmedName = trim($entry['name'] ?? '');
                    if (empty($trimmedName)) {
                        continue;
                    }

                    $nextWorkerNum = Worker::withTrashed()->count() + 1;
                    $workerCode = 'WRK-' . str_pad((string) $nextWorkerNum, 4, '0', STR_PAD_LEFT);
                    while (Worker::withTrashed()->where('worker_code', $workerCode)->exists()) {
                        $nextWorkerNum++;
                        $workerCode = 'WRK-' . str_pad((string) $nextWorkerNum, 4, '0', STR_PAD_LEFT);
                    }

                    $worker = Worker::create([
                        'worker_code' => $workerCode,
                        'name' => $trimmedName,
                        'status' => 'active',
                        'join_date' => $startDate,
                    ]);

                    // Default baseline rate
                    WageRate::create([
                        'worker_id' => $worker->id,
                        'rate_type' => $rateType,
                        'rate_amount' => $rateAmount,
                        'valid_from' => $startDate,
                    ]);

                    $workerId = $worker->id;
                } else {
                    $workerId = ! empty($entry['worker_id']) ? (int) $entry['worker_id'] : null;
                }

                if (! $workerId) {
                    continue;
                }

                // Link worker to project
                WorkerAssignment::firstOrCreate([
                    'worker_id' => $workerId,
                    'project_id' => $project->id,
                ], [
                    'start_date' => $startDate,
                    'work_type' => 'Site Worker',
                ]);

                // Record project-specific wage rate override
                WageRate::create([
                    'worker_id' => $workerId,
                    'project_override_id' => $project->id,
                    'rate_type' => $rateType,
                    'rate_amount' => $rateAmount,
                    'valid_from' => $startDate,
                ]);
            }

            AuditEvent::log('created', 'Project', $project->id, null, $project->toArray());

            return $project;
        });
    }
}
