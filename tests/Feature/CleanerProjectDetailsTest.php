<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\ProjectTask;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CleanerProjectDetailsTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $client = Client::create([
            'client_code' => 'CLI-DET-01',
            'name' => 'Detail Client Ltd',
            'status' => 'active',
        ]);

        $this->project = Project::create([
            'project_code' => 'PRJ-DET-01',
            'client_id' => $client->id,
            'title' => 'Refurbishment Phase 5',
            'category' => 'Commercial Fitout',
            'contract_amount' => 40000,
            'status' => 'Active',
            'priority' => 'High',
            'progress_percent' => 25,
        ]);
    }

    public function test_unauthenticated_user_cannot_access_project_details_or_mutations(): void
    {
        $this->get(route('projects.show', $this->project->id))
            ->assertRedirect(route('login'));

        $this->post(route('projects.tasks.store', $this->project->id), [
            'name' => 'Unauth Task',
            'status' => 'Pending',
            'progress_percent' => 0,
        ])->assertRedirect(route('login'));
    }

    public function test_project_show_renders_view_model_metrics_and_contextual_links_preserve_project_id(): void
    {
        $this->actingAs($this->user)
            ->get(route('projects.show', $this->project->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Show')
                ->where('project.id', $this->project->id)
                ->where('project.project_code', 'PRJ-DET-01')
                ->where('project.revised_contract_value', 40000)
            );

        $this->actingAs($this->user)
            ->get(route('expenses.create', ['project_id' => $this->project->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedProjectId', $this->project->id)
            );

        $this->actingAs($this->user)
            ->get(route('attendance.index', ['project_id' => $this->project->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedProjectId', $this->project->id)
            );
    }

    public function test_project_update_variation_and_task_crud_work_without_regression(): void
    {
        // Update project overview
        $this->actingAs($this->user)->put(route('projects.update', $this->project->id), [
            'title' => 'Refurbishment Phase 5',
            'contract_amount' => 40000,
            'status' => 'Active',
            'priority' => 'High',
            'progress_percent' => 40,
            'site_address' => '10 Downing Way',
        ])->assertRedirect();

        $this->assertEquals(40, $this->project->fresh()->progress_percent);

        // Create approved variation -> updates revised contract value
        $this->actingAs($this->user)->post(route('projects.variations.store', $this->project->id), [
            'description' => 'Additional glazing',
            'variation_amount' => 5000,
            'state' => 'Approved',
            'decision_date' => '2026-12-14',
        ])->assertRedirect();

        $this->assertEquals(45000.0, (float) $this->project->fresh()->revised_contract_value);

        // Create, complete, and delete task
        $this->actingAs($this->user)->post(route('projects.tasks.store', $this->project->id), [
            'name' => 'Site Inspection',
            'status' => 'Pending',
            'progress_percent' => 0,
        ])->assertRedirect();

        $task = ProjectTask::where('project_id', $this->project->id)->firstOrFail();

        $this->actingAs($this->user)->put(route('projects.tasks.update', [$this->project->id, $task->id]), [
            'status' => 'Completed',
            'progress_percent' => 100,
        ])->assertRedirect();

        $this->assertEquals('Completed', $task->fresh()->status);

        $this->actingAs($this->user)->delete(route('projects.tasks.destroy', [$this->project->id, $task->id]))
            ->assertRedirect();

        $this->assertDatabaseMissing('project_tasks', ['id' => $task->id]);
    }
}
