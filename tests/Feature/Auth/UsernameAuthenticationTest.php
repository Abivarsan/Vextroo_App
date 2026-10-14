<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UsernameAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_user_with_unique_username_and_email(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'Kamal Silva',
            'username' => 'kamal.silva',
            'email' => 'kamal@vextroo.com',
            'phone' => '+94 77 123 4567',
            'password' => 'Password123!',
            'role' => 'staff',
        ]);

        $response->assertSessionHasNoErrors();
        $response->assertRedirect();

        $this->assertDatabaseHas('users', [
            'name' => 'Kamal Silva',
            'username' => 'kamal.silva',
            'email' => 'kamal@vextroo.com',
            'role' => 'staff',
            'status' => 'active',
        ]);
    }

    public function test_cannot_create_user_with_duplicate_username(): void
    {
        $admin = User::factory()->admin()->create();

        User::factory()->create([
            'username' => 'kamal.silva',
            'email' => 'first@vextroo.com',
        ]);

        // Attempt creating a second user with the same username
        $response = $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'Kamal Silva Second',
            'username' => 'kamal.silva',
            'email' => 'second@vextroo.com',
            'password' => 'Password123!',
            'role' => 'staff',
        ]);

        $response->assertSessionHasErrors(['username']);
        $this->assertDatabaseMissing('users', [
            'email' => 'second@vextroo.com',
        ]);
    }

    public function test_cannot_create_user_with_duplicate_email(): void
    {
        $admin = User::factory()->admin()->create();

        User::factory()->create([
            'username' => 'user.one',
            'email' => 'duplicate@vextroo.com',
        ]);

        // Attempt creating a second user with the same email
        $response = $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'User Two',
            'username' => 'user.two',
            'email' => 'duplicate@vextroo.com',
            'password' => 'Password123!',
            'role' => 'staff',
        ]);

        $response->assertSessionHasErrors(['email']);
        $this->assertDatabaseMissing('users', [
            'username' => 'user.two',
        ]);
    }

    public function test_user_can_login_using_email(): void
    {
        $user = User::factory()->create([
            'username' => 'sunil.perera',
            'email' => 'sunil@vextroo.com',
            'password' => bcrypt('Password123!'),
            'status' => 'active',
        ]);

        $response = $this->post('/login', [
            'email' => 'sunil@vextroo.com',
            'password' => 'Password123!',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_user_can_login_using_username(): void
    {
        $user = User::factory()->create([
            'username' => 'sunil.perera',
            'email' => 'sunil@vextroo.com',
            'password' => bcrypt('Password123!'),
            'status' => 'active',
        ]);

        $response = $this->post('/login', [
            'email' => 'sunil.perera',
            'password' => 'Password123!',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_user_can_login_using_username_case_insensitively(): void
    {
        $user = User::factory()->create([
            'username' => 'sunil.perera',
            'email' => 'sunil@vextroo.com',
            'password' => bcrypt('Password123!'),
            'status' => 'active',
        ]);

        // Upper/mixed-case username input
        $response = $this->post('/login', [
            'email' => 'Sunil.Perera',
            'password' => 'Password123!',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_deactivated_user_cannot_login_using_username(): void
    {
        $user = User::factory()->inactive()->create([
            'username' => 'inactive.staff',
            'email' => 'inactive@vextroo.com',
            'password' => bcrypt('Password123!'),
        ]);

        $response = $this->post('/login', [
            'email' => 'inactive.staff',
            'password' => 'Password123!',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors([
            'email' => 'This account has been deactivated. Please contact an administrator.',
        ]);
    }
}
