<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class UserDeactivationTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_user_can_login_and_updates_last_login_at(): void
    {
        $user = User::factory()->create([
            'status' => 'active',
            'last_login_at' => null,
        ]);

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));

        $user->refresh();
        $this->assertNotNull($user->last_login_at);
    }

    public function test_deactivated_user_cannot_login_with_valid_password(): void
    {
        $user = User::factory()->inactive()->create();

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors([
            'email' => 'This account has been deactivated. Please contact an administrator.',
        ]);
    }

    public function test_deactivated_user_with_wrong_password_shows_generic_auth_failed(): void
    {
        $user = User::factory()->inactive()->create();

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors(['email']);
        $this->assertNotEquals(
            'This account has been deactivated. Please contact an administrator.',
            session('errors')->first('email')
        );
    }

    public function test_active_session_is_terminated_if_user_is_deactivated_during_session(): void
    {
        $user = User::factory()->create(['status' => 'active']);

        // Authenticate as user
        $this->actingAs($user);
        $response = $this->get('/dashboard');
        $response->assertOk();

        // Admin deactivates user
        $user->update(['status' => 'inactive']);

        // Next request by user must be intercepted and logged out
        $response = $this->get('/dashboard');
        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_admin_deactivation_action_terminates_session_records(): void
    {
        $admin = User::factory()->admin()->create();
        $staff = User::factory()->create(['status' => 'active']);

        // Insert mock session in sessions table
        DB::table('sessions')->insert([
            'id' => 'mock-session-id-12345',
            'user_id' => $staff->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'Mozilla/5.0',
            'payload' => 'payload',
            'last_activity' => time(),
        ]);

        $this->assertDatabaseHas('sessions', ['user_id' => $staff->id]);

        // Admin deactivates staff via UserController
        $response = $this->actingAs($admin)->post(route('users.status', $staff->id));
        $response->assertRedirect();

        $staff->refresh();
        $this->assertEquals('inactive', $staff->status);

        // Session record must be wiped from sessions table
        $this->assertDatabaseMissing('sessions', ['user_id' => $staff->id]);
    }

    public function test_admin_cannot_deactivate_self(): void
    {
        $admin = User::factory()->admin()->create(['status' => 'active']);

        $response = $this->actingAs($admin)->post(route('users.status', $admin->id));
        $response->assertSessionHas('error', 'Cannot deactivate your own account.');

        $admin->refresh();
        $this->assertEquals('active', $admin->status);
    }

    public function test_non_admin_cannot_toggle_user_status(): void
    {
        $staff = User::factory()->create();
        $otherStaff = User::factory()->create();

        $response = $this->actingAs($staff)->post(route('users.status', $otherStaff->id));
        $response->assertForbidden();
    }
}
