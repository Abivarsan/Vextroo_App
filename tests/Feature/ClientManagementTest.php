<?php

namespace Tests\Feature;

use App\Models\AuditEvent;
use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create(['status' => 'active', 'role' => 'admin']);
    }

    public function test_client_directory_renders_successfully(): void
    {
        Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Acme Corporation',
            'organization' => 'Acme Holdings',
            'status' => 'active',
        ]);

        $response = $this->actingAs($this->user)->get('/masters/clients');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Masters/Clients')
            ->has('clients.data', 1)
            ->where('clients.data.0.client_code', 'CLI-001')
            ->where('clients.data.0.status', 'active')
        );
    }

    public function test_authenticated_user_can_toggle_client_status_from_active_to_inactive(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-101',
            'name' => 'Apex Developments',
            'status' => 'active',
        ]);

        $response = $this->actingAs($this->user)->post("/masters/clients/{$client->id}/status");

        $response->assertRedirect();
        $response->assertSessionHas('success', "Client Apex Developments marked as inactive.");

        $client->refresh();
        $this->assertEquals('inactive', $client->status);

        $this->assertDatabaseHas('audit_events', [
            'entity_type' => 'Client',
            'entity_id' => $client->id,
            'action' => 'updated',
        ]);
    }

    public function test_authenticated_user_can_toggle_client_status_from_inactive_to_active(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-102',
            'name' => 'Blue Sky Realty',
            'status' => 'inactive',
        ]);

        $response = $this->actingAs($this->user)->post("/masters/clients/{$client->id}/status");

        $response->assertRedirect();
        $response->assertSessionHas('success', "Client Blue Sky Realty marked as active.");

        $client->refresh();
        $this->assertEquals('active', $client->status);
    }

    public function test_inactive_client_is_excluded_from_new_project_creation_options(): void
    {
        $activeClient = Client::create([
            'client_code' => 'CLI-201',
            'name' => 'Active Client Group',
            'status' => 'active',
        ]);

        $inactiveClient = Client::create([
            'client_code' => 'CLI-202',
            'name' => 'Inactive Client Corp',
            'status' => 'inactive',
        ]);

        $response = $this->actingAs($this->user)->get('/projects/create');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Projects/Create')
            ->has('clients', 1)
            ->where('clients.0.id', $activeClient->id)
        );
    }

    public function test_authenticated_user_can_soft_delete_client(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-301',
            'name' => 'Delete Target Ltd',
            'status' => 'active',
        ]);

        $response = $this->actingAs($this->user)->delete("/masters/clients/{$client->id}");

        $response->assertRedirect();
        $response->assertSessionHas('success', "Client Delete Target Ltd deleted successfully.");

        // Assert soft deleted
        $this->assertNull(Client::find($client->id));
        $this->assertNotNull(Client::withTrashed()->find($client->id));
        $this->assertNotNull(Client::withTrashed()->find($client->id)->deleted_at);

        $this->assertDatabaseHas('audit_events', [
            'entity_type' => 'Client',
            'entity_id' => $client->id,
            'action' => 'deleted',
        ]);
    }

    public function test_historical_projects_remain_linked_when_client_is_soft_deleted(): void
    {
        $client = Client::create([
            'client_code' => 'CLI-401',
            'name' => 'Heritage Developments',
            'status' => 'active',
        ]);

        $project = Project::create([
            'project_code' => 'PRJ-TEST-001',
            'client_id' => $client->id,
            'title' => 'Heritage Villa Project',
            'category' => 'Residential',
            'status' => 'Active',
        ]);

        // Soft delete the client
        $this->actingAs($this->user)->delete("/masters/clients/{$client->id}");

        // Project must remain intact and its client relation must resolve
        $project->refresh();
        $this->assertEquals('PRJ-TEST-001', $project->project_code);
        $this->assertNotNull($project->client);
        $this->assertEquals('Heritage Developments', $project->client->name);
        $this->assertEquals('CLI-401', $project->client->client_code);
    }

    public function test_client_directory_filters_by_search_query(): void
    {
        Client::create([
            'client_code' => 'CLI-001',
            'name' => 'Acme Corporation',
            'organization' => 'Acme Holdings',
            'phone' => '0771234567',
            'status' => 'active',
        ]);

        Client::create([
            'client_code' => 'CLI-002',
            'name' => 'Apex Developments',
            'organization' => 'Apex UK Group',
            'phone' => '0779998888',
            'status' => 'active',
        ]);

        // Search matching Acme
        $response = $this->actingAs($this->user)->get('/masters/clients?search=Acme');
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Masters/Clients')
            ->has('clients.data', 1)
            ->where('clients.data.0.name', 'Acme Corporation')
            ->where('filters.search', 'Acme')
        );

        // Search matching by phone
        $responsePhone = $this->actingAs($this->user)->get('/masters/clients?search=9998888');
        $responsePhone->assertOk();
        $responsePhone->assertInertia(fn ($page) => $page
            ->component('Masters/Clients')
            ->has('clients.data', 1)
            ->where('clients.data.0.name', 'Apex Developments')
        );

        // Search non-existent
        $responseEmpty = $this->actingAs($this->user)->get('/masters/clients?search=NonExistentCompany');
        $responseEmpty->assertOk();
        $responseEmpty->assertInertia(fn ($page) => $page
            ->component('Masters/Clients')
            ->has('clients.data', 0)
        );
    }
}
