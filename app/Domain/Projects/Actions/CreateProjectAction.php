<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Project;

final class CreateProjectAction
{
    public function execute(array $data): Project
    {
        $project = Project::create($data);

        AuditEvent::log('created', 'Project', $project->id, null, $project->toArray());

        return $project;
    }
}
