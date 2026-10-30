<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Project;
use App\Models\User;
use App\Models\WageRate;
use App\Models\Worker;
use App\Models\WorkerAssignment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectWorkerAssignmentTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;
    protected Client $client;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'admin']);
        $this->client = Client::create([
            'client_code' => 'CLI-0001',
            'name' => 'Apex Developments Ltd',
            'status' => 'active',
        ]);
    }

    public function test_can_create_project_with_existing_workers_and_assigned_salaries(): void
    {
        $worker1 = Worker::create([
            'worker_code' => 'WRK-0001',
            'name' => 'Michael Scott',
            'status' => 'active',
        ]);
        WageRate::create([
            'worker_id' => $worker1->id,
            'rate_type' => 'Daily',
            'rate_amount' => 120.00,
            'valid_from' => '2026-01-01',
        ]);

        $worker2 = Worker::create([
            'worker_code' => 'WRK-0002',
            'name' => 'Dwight Schrute',
            'status' => 'active',
        ]);
        WageRate::create([
            'worker_id' => $worker2->id,
            'rate_type' => 'Daily',
            'rate_amount' => 140.00,
            'valid_from' => '2026-01-01',
        ]);

        $payload = [
            'project_code' => 'PRJ-9001',
            'client_id' => $this->client->id,
            'title' => 'Office Refurbishment Phase 1',
            'contract_amount' => 45000.00,
            'status' => 'Active',
            'priority' => 'High',
            'planned_start_date' => '2026-11-01',
            'workers' => [
                [
                    'mode' => 'existing',
                    'worker_id' => $worker1->id,
                    'rate_type' => 'Daily',
                    'rate_amount' => 135.00, // project-specific agreed salary
                ],
                [
                    'mode' => 'existing',
                    'worker_id' => $worker2->id,
                    'rate_type' => 'Daily',
                    'rate_amount' => 150.00,
                ],
            ],
        ];

        $response = $this->actingAs($this->user)->post(route('projects.store'), $payload);

        $project = Project::where('project_code', 'PRJ-9001')->firstOrFail();
        $response->assertRedirect(route('projects.show', $project->id));

        // Check worker assignments created
        $this->assertDatabaseHas('worker_assignments', [
            'worker_id' => $worker1->id,
            'project_id' => $project->id,
        ]);
        $this->assertDatabaseHas('worker_assignments', [
            'worker_id' => $worker2->id,
            'project_id' => $project->id,
        ]);

        // Check project-specific override wage rates
        $this->assertDatabaseHas('wage_rates', [
            'worker_id' => $worker1->id,
            'project_override_id' => $project->id,
            'rate_amount' => 135.00,
        ]);
        $this->assertDatabaseHas('wage_rates', [
            'worker_id' => $worker2->id,
            'project_override_id' => $project->id,
            'rate_amount' => 150.00,
        ]);

        // Verify effective rate resolution for this project
        $effectiveRate = $worker1->getEffectiveRate('2026-11-05', $project->id);
        $this->assertNotNull($effectiveRate);
        $this->assertEquals(135.00, (float)$effectiveRate->rate_amount);
    }

    public function test_can_create_project_with_new_worker_inline(): void
    {
        $payload = [
            'project_code' => 'PRJ-9002',
            'client_id' => $this->client->id,
            'title' => 'Boutique Store Fitout',
            'contract_amount' => 30000.00,
            'status' => 'Active',
            'priority' => 'Medium',
            'planned_start_date' => '2026-11-10',
            'workers' => [
                [
                    'mode' => 'new',
                    'name' => 'Pam Beesly',
                    'rate_type' => 'Daily',
                    'rate_amount' => 160.00,
                ],
            ],
        ];

        $response = $this->actingAs($this->user)->post(route('projects.store'), $payload);

        $project = Project::where('project_code', 'PRJ-9002')->firstOrFail();
        $response->assertRedirect(route('projects.show', $project->id));

        // Verify worker was registered
        $worker = Worker::where('name', 'Pam Beesly')->first();
        $this->assertNotNull($worker);
        $this->assertEquals('active', $worker->status);
        $this->assertStringStartsWith('WRK-', $worker->worker_code);

        // Verify baseline and project override rates
        $this->assertDatabaseHas('wage_rates', [
            'worker_id' => $worker->id,
            'project_override_id' => null,
            'rate_amount' => 160.00,
        ]);
        $this->assertDatabaseHas('wage_rates', [
            'worker_id' => $worker->id,
            'project_override_id' => $project->id,
            'rate_amount' => 160.00,
        ]);

        // Verify assignment
        $this->assertDatabaseHas('worker_assignments', [
            'worker_id' => $worker->id,
            'project_id' => $project->id,
        ]);
    }

    public function test_rejects_duplicate_worker_name_on_project_creation(): void
    {
        Worker::create([
            'worker_code' => 'WRK-0010',
            'name' => 'Jim Halpert',
            'status' => 'active',
        ]);

        $payload = [
            'project_code' => 'PRJ-9003',
            'client_id' => $this->client->id,
            'title' => 'Warehouse Renovation',
            'contract_amount' => 50000.00,
            'status' => 'Active',
            'priority' => 'Medium',
            'workers' => [
                [
                    'mode' => 'new',
                    'name' => 'jim halpert', // case-insensitive duplicate
                    'rate_type' => 'Daily',
                    'rate_amount' => 175.00,
                ],
            ],
        ];

        $response = $this->actingAs($this->user)->post(route('projects.store'), $payload);

        $response->assertSessionHasErrors(['workers.0.name']);
        $this->assertDatabaseMissing('projects', ['project_code' => 'PRJ-9003']);
    }

    public function test_can_update_worker_profile_and_salary_in_workforce(): void
    {
        $worker = Worker::create([
            'worker_code' => 'WRK-0020',
            'name' => 'Stanley Hudson',
            'contact' => '+44 7111 222333',
            'status' => 'active',
        ]);
        WageRate::create([
            'worker_id' => $worker->id,
            'rate_type' => 'Daily',
            'rate_amount' => 110.00,
            'valid_from' => '2026-01-01',
        ]);

        $updateData = [
            'name' => 'Stanley Hudson Jr.',
            'contact' => '+44 7999 888777',
            'join_date' => '2026-03-01',
            'rate_type' => 'Daily',
            'rate_amount' => 145.00,
            'payment_details' => 'Barclays Acct: 12345678, Sort: 20-00-00',
            'notes' => 'Senior technician on sites',
        ];

        $response = $this->actingAs($this->user)->put(route('workforce.update', $worker->id), $updateData);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $fresh = $worker->fresh();
        $this->assertEquals('Stanley Hudson Jr.', $fresh->name);
        $this->assertEquals('+44 7999 888777', $fresh->contact);
        $this->assertEquals('Barclays Acct: 12345678, Sort: 20-00-00', $fresh->payment_details);
        $this->assertEquals('Senior technician on sites', $fresh->notes);

        // Verify base rate was updated
        $baseRate = $fresh->wageRates()->whereNull('project_override_id')->first();
        $this->assertNotNull($baseRate);
        $this->assertEquals(145.00, (float)$baseRate->rate_amount);
    }

    public function test_rejects_duplicate_name_when_updating_worker(): void
    {
        $worker1 = Worker::create([
            'worker_code' => 'WRK-0021',
            'name' => 'Kelly Kapoor',
            'status' => 'active',
        ]);
        $worker2 = Worker::create([
            'worker_code' => 'WRK-0022',
            'name' => 'Ryan Howard',
            'status' => 'active',
        ]);

        // Attempt to rename worker2 to worker1's name
        $response = $this->actingAs($this->user)->put(route('workforce.update', $worker2->id), [
            'name' => 'Kelly Kapoor',
            'rate_type' => 'Daily',
            'rate_amount' => 120.00,
        ]);

        $response->assertSessionHasErrors(['name']);
        $this->assertEquals('Ryan Howard', $worker2->fresh()->name);
    }

    public function test_rejects_duplicate_name_on_new_worker_registration(): void
    {
        Worker::create([
            'worker_code' => 'WRK-0030',
            'name' => 'Angela Martin',
            'status' => 'active',
        ]);

        $response = $this->actingAs($this->user)->post(route('workforce.store'), [
            'worker_code' => 'WRK-0031',
            'name' => 'Angela Martin',
            'rate_type' => 'Daily',
            'rate_amount' => 130.00,
        ]);

        $response->assertSessionHasErrors(['name']);
    }
}
