<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Client;
use App\Models\Project;

final class CreateProjectAction
{
    public function execute(array $data): Project
    {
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

        $project = Project::create($data);

        AuditEvent::log('created', 'Project', $project->id, null, $project->toArray());

        return $project;
    }
}
