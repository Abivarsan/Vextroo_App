<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_is_disabled(): void
    {
        $response = $this->get('/register');
        $response->assertStatus(404);

        $postResponse = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);
        $postResponse->assertStatus(404);
    }

    public function test_admin_can_provision_new_staff_account(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $response = $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'Site Manager Kamal',
            'username' => 'kamal.silva',
            'email' => 'kamal@vextroo.com',
            'phone' => '+94771234567',
            'password' => 'SecurePass123!',
            'role' => 'staff',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'username' => 'kamal.silva',
            'email' => 'kamal@vextroo.com',
            'role' => 'staff',
            'status' => 'active',
        ]);
    }

    public function test_staff_cannot_provision_user_accounts(): void
    {
        $staff = User::factory()->create([
            'role' => 'staff',
            'status' => 'active',
        ]);

        $response = $this->actingAs($staff)->post(route('users.store'), [
            'name' => 'Illegal User',
            'email' => 'illegal@vextroo.com',
            'password' => 'SecurePass123!',
            'role' => 'staff',
        ]);

        $response->assertStatus(403);
    }
}
