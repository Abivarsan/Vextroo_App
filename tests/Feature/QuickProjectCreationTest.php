<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use App\Models\Worker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuickProjectCreationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Client $client;
    private Worker $workerA;
    private Worker $workerB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->client = Client::create([
            'client_code' => 'CLI-1001',
            'name' => 'Apex Commercial Ltd',
            'status' => 'active',
        ]);

        $this->workerA = Worker::create([
            'worker_code' => 'WRK-1001',
            'name' => 'John Mason',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);

        $this->workerB = Worker::create([
            'worker_code' => 'WRK-1002',
            'name' => 'Alex Spark',
            'status' => 'active',
            'join_date' => '2026-01-01',
        ]);
    }

    public function test_unauthenticated_user_cannot_view_or_create_projects(): void
    {
        $this->get(route('projects.create'))->assertRedirect(route('login'));

        $this->post(route('projects.store'), [
            'project_code' => 'PRJ-UNAUTH',
            'client_id' => $this->client->id,
            'title' => 'Unauthorized Site',
            'contract_amount' => 10000,
            'status' => 'Active',
            'priority' => 'Medium',
        ])->assertRedirect(route('login'));

        $this->assertDatabaseMissing('projects', ['project_code' => 'PRJ-UNAUTH']);
    }

    public function test_can_create_project_with_minimum_valid_information_and_existing_client(): void
    {
        $response = $this->actingAs($this->user)->post(route('projects.store'), [
            'project_code' => 'PRJ-MIN-01',
            'client_id' => $this->client->id,
            'new_client_name' => '',
            'title' => 'Quick Fitout Project',
            'category' => 'Renovation',
            'site_address' => '',
            'planned_start_date' => '2026-12-14',
            'planned_end_date' => '',
            'contract_amount' => 25000.50,
            'status' => 'Active',
            'priority' => 'Medium',
            'internal_contact' => '',
            'description' => '',
            'workers' => [],
        ]);

        $project = Project::where('project_code', 'PRJ-MIN-01')->first();
        $this->assertNotNull($project);
        $response->assertRedirect(route('projects.show', $project->id));
        $this->assertEquals($this->client->id, $project->client_id);
        $this->assertEquals(25000.50, (float) $project->contract_amount);
    }

    public function test_can_create_project_with_all_additional_details(): void
    {
        $response = $this->actingAs($this->user)->post(route('projects.store'), [
            'project_code' => 'PRJ-FULL-01',
            'client_id' => $this->client->id,
            'new_client_name' => '',
            'title' => 'Full Scope Commercial Build',
            'category' => 'Commercial Fitout',
            'site_address' => '42 High Street, Leeds',
            'planned_start_date' => '2026-12-15',
            'planned_end_date' => '2027-03-30',
            'contract_amount' => 145000,
            'status' => 'Approved',
            'priority' => 'High',
            'internal_contact' => 'Sarah Engineer',
            'description' => 'Complete structural and MEP package.',
            'workers' => [],
        ]);

        $project = Project::where('project_code', 'PRJ-FULL-01')->first();
        $this->assertNotNull($project);
        $response->assertRedirect(route('projects.show', $project->id));
        $this->assertEquals('Commercial Fitout', $project->category);
        $this->assertEquals('Approved', $project->status);
        $this->assertEquals('High', $project->priority);
        $this->assertEquals('42 High Street, Leeds', $project->site_address);
        $this->assertEquals('Sarah Engineer', $project->internal_contact);
        $this->assertEquals('2027-03-30', $project->planned_end_date->toDateString());
    }

    public function test_can_create_project_with_new_client(): void
    {
        $response = $this->actingAs($this->user)->post(route('projects.store'), [
            'project_code' => 'PRJ-NEWCLI-01',
            'client_id' => '',
            'new_client_name' => 'Brand New Retail Group',
            'title' => 'New Client Flagship Store',
            'category' => 'Interior Fitting',
            'contract_amount' => 60000,
            'status' => 'Active',
            'priority' => 'Medium',
            'workers' => [],
        ]);

        $project = Project::where('project_code', 'PRJ-NEWCLI-01')->first();
        $this->assertNotNull($project);
        $response->assertRedirect(route('projects.show', $project->id));
        $this->assertDatabaseHas('clients', ['name' => 'Brand New Retail Group']);
        $this->assertEquals('Brand New Retail Group', $project->client->name);
    }

    public function test_can_create_project_with_multiple_existing_and_new_workers(): void
    {
        $response = $this->actingAs($this->user)->post(route('projects.store'), [
            'project_code' => 'PRJ-WRK-01',
            'client_id' => $this->client->id,
            'title' => 'Multi Worker Site',
            'contract_amount' => 80000,
            'status' => 'Active',
            'priority' => 'High',
            'workers' => [
                [
                    'mode' => 'existing',
                    'worker_id' => $this->workerA->id,
                    'name' => '',
                    'rate_amount' => 160,
                    'rate_type' => 'Daily',
                ],
                [
                    'mode' => 'existing',
                    'worker_id' => $this->workerB->id,
                    'name' => '',
                    'rate_amount' => 25,
                    'rate_type' => 'Hourly',
                ],
                [
                    'mode' => 'new',
                    'worker_id' => '',
                    'name' => 'Samir Plasterer',
                    'rate_amount' => 3200,
                    'rate_type' => 'Monthly',
                ],
            ],
        ]);

        $project = Project::where('project_code', 'PRJ-WRK-01')->first();
        $this->assertNotNull($project);
        $response->assertRedirect(route('projects.show', $project->id));
        $this->assertDatabaseHas('workers', ['name' => 'Samir Plasterer']);
        $this->assertEquals(3, $project->workerAssignments()->count());
    }

    public function test_rejects_duplicate_project_code_invalid_contract_dates_and_worker_rates(): void
    {
        Project::create([
            'project_code' => 'PRJ-DUP-01',
            'client_id' => $this->client->id,
            'title' => 'Existing Project',
            'contract_amount' => 10000,
            'status' => 'Active',
            'priority' => 'Medium',
        ]);

        $response = $this->actingAs($this->user)->post(route('projects.store'), [
            'project_code' => 'PRJ-DUP-01',
            'client_id' => '',
            'new_client_name' => '',
            'title' => '',
            'planned_start_date' => 'not-a-date',
            'planned_end_date' => 'invalid-date',
            'contract_amount' => -500,
            'status' => 'InvalidStatus',
            'priority' => 'Urgent',
            'workers' => [
                [
                    'mode' => 'existing',
                    'worker_id' => '',
                    'name' => '',
                    'rate_amount' => -10,
                    'rate_type' => 'Weekly',
                ],
            ],
        ]);

        $response->assertSessionHasErrors([
            'project_code',
            'client_id',
            'new_client_name',
            'title',
            'planned_start_date',
            'planned_end_date',
            'contract_amount',
            'status',
            'priority',
            'workers.0.worker_id',
            'workers.0.rate_amount',
            'workers.0.rate_type',
        ]);
    }
}
