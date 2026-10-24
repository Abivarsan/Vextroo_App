<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Project;

final class UpdateProjectAction
{
    public function execute(Project $project, array $data): Project
    {
        $before = $project->toArray();
        $project->update($data);
        AuditEvent::log('updated', 'Project', $project->id, $before, $project->fresh()->toArray());

        return $project;
    }
}
