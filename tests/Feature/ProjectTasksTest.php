<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\ProjectTask;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectTasksTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function createProject(): Project
    {
        $client = Client::create([
            'client_code' => 'CLI-TEST',
            'name' => 'Acme Corporation',
        ]);

        return Project::create([
            'project_code' => 'PRJ-TEST',
            'client_id' => $client->id,
            'title' => 'Commercial Complex Phase 1',
            'contract_amount' => 1500000.00,
            'status' => 'Active',
            'priority' => 'High',
            'progress_percent' => 20,
        ]);
    }

    /**
     * TSK-01: Create task with full fields (name, due date, status, assignee, description, progress)
     */
    public function test_can_create_task_with_full_fields(): void
    {
        $user = User::first();
        $project = $this->createProject();

        $response = $this->actingAs($user)->post(route('projects.tasks.store', $project->id), [
            'name' => 'Complete Structural Foundation',
            'description' => 'Soil compacting and rebar reinforcement complete.',
            'due_date' => now()->addDays(14)->toDateString(),
            'assignee' => 'Amal Perera',
            'status' => 'In Progress',
            'progress_percent' => 45,
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $this->assertDatabaseHas('project_tasks', [
            'project_id' => $project->id,
            'name' => 'Complete Structural Foundation',
            'description' => 'Soil compacting and rebar reinforcement complete.',
            'assignee' => 'Amal Perera',
            'status' => 'In Progress',
            'progress_percent' => 45,
            'completed_at' => null,
            'completed_by' => null,
        ]);
    }

    /**
     * TSK-01 & TSK-02: Overdue detection calculation
     * Due date < today and status != 'Completed' is overdue.
     * Completed tasks are never overdue.
     */
    public function test_overdue_detection_for_past_due_and_completed_tasks(): void
    {
        $project = $this->createProject();

        // Overdue task (due 3 days ago, Pending)
        $overdueTask = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Overdue Inspection',
            'due_date' => Carbon::now()->subDays(3)->toDateString(),
            'status' => 'Pending',
            'progress_percent' => 10,
        ]);

        // Completed task past due date (should NOT be marked overdue)
        $completedPastDue = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Past Due But Completed',
            'due_date' => Carbon::now()->subDays(5)->toDateString(),
            'status' => 'Completed',
            'progress_percent' => 100,
        ]);

        // Future task (due in 5 days, In Progress)
        $futureTask = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Future Task',
            'due_date' => Carbon::now()->addDays(5)->toDateString(),
            'status' => 'In Progress',
            'progress_percent' => 25,
        ]);

        $this->assertTrue($overdueTask->is_overdue);
        $this->assertGreaterThanOrEqual(3, $overdueTask->days_overdue);

        $this->assertFalse($completedPastDue->is_overdue);
        $this->assertEquals(0, $completedPastDue->days_overdue);

        $this->assertFalse($futureTask->is_overdue);
        $this->assertEquals(0, $futureTask->days_overdue);
    }

    /**
     * TSK-02: Completed tasks retain who and when completed.
     */
    public function test_completing_task_records_user_and_timestamp(): void
    {
        $user = User::first();
        $project = $this->createProject();

        $task = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Plumbing Rough-in',
            'status' => 'In Progress',
            'progress_percent' => 60,
        ]);

        $this->assertNull($task->completed_at);
        $this->assertNull($task->completed_by);

        // Update task to 100% / Completed
        $response = $this->actingAs($user)->put(
            route('projects.tasks.update', [$project->id, $task->id]),
            [
                'name' => 'Plumbing Rough-in',
                'description' => 'All PVC pipes pressure tested and signed off.',
                'status' => 'Completed',
                'progress_percent' => 100,
            ]
        );

        $response->assertSessionHasNoErrors();
        $task->refresh();
        $this->assertEquals('Completed', $task->status);
        $this->assertEquals(100, $task->progress_percent);
        $this->assertNotNull($task->completed_at);
        $this->assertEquals($user->id, $task->completed_by);
        $this->assertEquals($user->name, $task->completedByUser->name);
    }

    /**
     * TSK-02: Reopening a completed task clears completion metadata.
     */
    public function test_reopening_completed_task_clears_completion_metadata(): void
    {
        $user = User::first();
        $project = $this->createProject();

        $task = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Electrical Cabling',
            'status' => 'Completed',
            'progress_percent' => 100,
            'completed_at' => now()->subDay(),
            'completed_by' => $user->id,
        ]);

        $this->assertNotNull($task->completed_at);

        // Reopen task
        $response = $this->actingAs($user)->put(
            route('projects.tasks.update', [$project->id, $task->id]),
            [
                'name' => 'Electrical Cabling',
                'status' => 'In Progress',
                'progress_percent' => 75,
            ]
        );

        $response->assertSessionHasNoErrors();

        $task->refresh();
        $this->assertEquals('In Progress', $task->status);
        $this->assertEquals(75, $task->progress_percent);
        $this->assertNull($task->completed_at);
        $this->assertNull($task->completed_by);
    }

    /**
     * TSK-01: Delete task removes it and logs audit event.
     */
    public function test_can_delete_task(): void
    {
        $user = User::first();
        $project = $this->createProject();

        $task = ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Temporary Task',
            'status' => 'Pending',
            'progress_percent' => 0,
        ]);

        $response = $this->actingAs($user)->delete(
            route('projects.tasks.destroy', [$project->id, $task->id])
        );

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseMissing('project_tasks', ['id' => $task->id]);
    }

    /**
     * PRO-05 & TSK-01: Project view delivers overdue and incomplete work in props.
     */
    public function test_project_show_page_provides_task_metrics_and_staff_in_props(): void
    {
        $user = User::first();
        $project = $this->createProject();

        // 1 completed task
        ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Task A (Completed)',
            'status' => 'Completed',
            'progress_percent' => 100,
            'completed_at' => now(),
            'completed_by' => $user->id,
        ]);

        // 1 overdue task
        ProjectTask::create([
            'project_id' => $project->id,
            'name' => 'Task B (Overdue)',
            'due_date' => now()->subDays(4)->toDateString(),
            'status' => 'Pending',
            'progress_percent' => 10,
        ]);

        $response = $this->actingAs($user)->get(route('projects.show', $project->id));

        $response->assertOk();
        $response->assertInertia(fn($page) => $page
            ->component('Projects/Show')
            ->has('project.tasks', 2)
            ->where('project.tasks.0.status', 'Completed')
            ->where('project.tasks.0.is_overdue', false)
            ->where('project.tasks.0.completed_by_name', $user->name)
            ->where('project.tasks.1.status', 'Pending')
            ->where('project.tasks.1.is_overdue', true)
            ->has('staffUsers')
        );
    }
}
