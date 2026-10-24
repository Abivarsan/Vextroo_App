<?php

namespace App\Domain\Projects\Actions;

use App\Models\AuditEvent;
use App\Models\Project;
use App\Models\ProjectTask;

final class SaveProjectTaskAction
{
    public function create(Project $project, array $data, ?int $userId): ProjectTask
    {
        $status = $data['status'] ?? 'Pending';
        $progress = $data['progress_percent'] ?? 0;
        $isCompleted = ($status === 'Completed' || $progress === 100);

        $task = $project->tasks()->create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'due_date' => $data['due_date'] ?? null,
            'assignee' => $data['assignee'] ?? null,
            'status' => $isCompleted ? 'Completed' : $status,
            'progress_percent' => $isCompleted ? 100 : $progress,
            'completed_at' => $isCompleted ? now() : null,
            'completed_by' => $isCompleted ? $userId : null,
        ]);

        AuditEvent::log('created', 'ProjectTask', $task->id, null, $task->toArray());

        return $task;
    }

    public function update(ProjectTask $task, array $data, ?int $userId): ProjectTask
    {
        $before = $task->toArray();
        $isCompleted = ($data['status'] === 'Completed' || ($data['progress_percent'] ?? 0) === 100);

        $updateData = [
            'status' => $isCompleted ? 'Completed' : $data['status'],
            'progress_percent' => $isCompleted ? 100 : $data['progress_percent'],
        ];

        if (isset($data['name'])) {
            $updateData['name'] = $data['name'];
        }
        if (array_key_exists('description', $data)) {
            $updateData['description'] = $data['description'];
        }
        if (array_key_exists('due_date', $data)) {
            $updateData['due_date'] = $data['due_date'];
        }
        if (array_key_exists('assignee', $data)) {
            $updateData['assignee'] = $data['assignee'];
        }

        if ($isCompleted && !$task->completed_at) {
            $updateData['completed_at'] = now();
            $updateData['completed_by'] = $userId;
        } elseif (!$isCompleted && $task->completed_at) {
            $updateData['completed_at'] = null;
            $updateData['completed_by'] = null;
        }

        $task->update($updateData);
        AuditEvent::log('updated', 'ProjectTask', $task->id, $before, $task->fresh()->toArray());

        return $task;
    }

    public function delete(ProjectTask $task): void
    {
        $before = $task->toArray();
        $task->delete();
        AuditEvent::log('deleted', 'ProjectTask', $task->id, $before, null);
    }
}
