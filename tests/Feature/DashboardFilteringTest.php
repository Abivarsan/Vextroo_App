<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardFilteringTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Client $clientA;
    protected Client $clientB;
    protected Project $projectActiveA;
    protected Project $projectCompletedA;
    protected Project $projectDraftB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'admin']);

        $this->clientA = Client::create([
            'client_code' => 'CLI-0101',
            'name' => 'Metro Living Ltd',
            'status' => 'active',
        ]);

        $this->clientB = Client::create([
            'client_code' => 'CLI-0102',
            'name' => 'Summit Towers Corp',
            'status' => 'active',
        ]);

        $this->projectActiveA = Project::create([
            'project_code' => 'PRJ-101',
            'client_id' => $this->clientA->id,
            'title' => 'City Centre Penthouse Renovation',
            'site_address' => '12 High Street, London',
            'contract_amount' => 50000.00,
            'status' => 'Active',
            'priority' => 'High',
        ]);

        $this->projectCompletedA = Project::create([
            'project_code' => 'PRJ-102',
            'client_id' => $this->clientA->id,
            'title' => 'Retail Showcase Fitting',
            'site_address' => '45 Commercial Road, London',
            'contract_amount' => 25000.00,
            'status' => 'Completed',
            'priority' => 'Medium',
        ]);

        $this->projectDraftB = Project::create([
            'project_code' => 'PRJ-103',
            'client_id' => $this->clientB->id,
            'title' => 'Suburban Villa Refurbishment',
            'site_address' => '8 Green Lane, Surrey',
            'contract_amount' => 80000.00,
            'status' => 'Draft',
            'priority' => 'Low',
        ]);
    }

    public function test_dashboard_renders_with_clients_and_all_projects_by_default(): void
    {
        $response = $this->actingAs($this->user)->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 3)
            ->has('clients', 2)
            ->where('filters.status', '')
            ->where('filters.client_id', '')
            ->where('filters.search', '')
        );
    }

    public function test_dashboard_filters_by_project_status_automatically(): void
    {
        // Filter by Active status
        $response = $this->actingAs($this->user)->get(route('dashboard', ['status' => 'Active']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-101')
            ->where('filters.status', 'Active')
        );

        // Filter by Completed status
        $responseCompleted = $this->actingAs($this->user)->get(route('dashboard', ['status' => 'Completed']));

        $responseCompleted->assertOk();
        $responseCompleted->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-102')
            ->where('filters.status', 'Completed')
        );
    }

    public function test_dashboard_filters_by_client_automatically(): void
    {
        $response = $this->actingAs($this->user)->get(route('dashboard', ['client_id' => $this->clientB->id]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-103')
            ->where('filters.client_id', (string)$this->clientB->id)
        );
    }

    public function test_dashboard_filters_by_search_query_automatically(): void
    {
        // Search by project title keyword
        $response = $this->actingAs($this->user)->get(route('dashboard', ['search' => 'Penthouse']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-101')
        );

        // Search by project code
        $responseCode = $this->actingAs($this->user)->get(route('dashboard', ['search' => 'PRJ-103']));

        $responseCode->assertOk();
        $responseCode->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-103')
        );

        // Search by client name
        $responseClient = $this->actingAs($this->user)->get(route('dashboard', ['search' => 'Summit Towers']));

        $responseClient->assertOk();
        $responseClient->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-103')
        );
    }

    public function test_dashboard_combines_status_and_client_filters(): void
    {
        // Client A has Active and Completed projects. Filter for Client A + Active:
        $response = $this->actingAs($this->user)->get(route('dashboard', [
            'client_id' => $this->clientA->id,
            'status' => 'Active',
        ]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 1)
            ->where('projects.0.project_code', 'PRJ-101')
        );

        // Filter for Client B + Active (returns 0 projects)
        $responseEmpty = $this->actingAs($this->user)->get(route('dashboard', [
            'client_id' => $this->clientB->id,
            'status' => 'Active',
        ]));

        $responseEmpty->assertOk();
        $responseEmpty->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('projects', 0)
        );
    }
}
