<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Project;
use App\Models\ProjectVariation;

final class CreateVariationAction
{
    public function execute(Project $project, array $data): ProjectVariation
    {
        $nextVar = $project->variations()->count() + 1;
        $code = "VAR-{$project->project_code}-" . str_pad((string)$nextVar, 2, '0', STR_PAD_LEFT);

        $variation = $project->variations()->create([
            'variation_code' => $code,
            'description' => $data['description'],
            'variation_amount' => $data['variation_amount'],
            'state' => $data['state'],
            'decision_date' => $data['decision_date'] ?? now()->toDateString(),
        ]);

        AuditEvent::log('created', 'ProjectVariation', $variation->id, null, $variation->toArray());

        return $variation;
    }
}
