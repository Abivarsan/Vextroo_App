<?php

namespace Tests\Feature;

use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SystemSettingsManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $staff;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->staff = User::factory()->create([
            'role' => 'staff',
            'status' => 'active',
        ]);

        SystemSetting::set('standard_hours_per_day', 8.0);
        SystemSetting::set('overtime_multiplier', 1.5);
    }

    public function test_authenticated_user_can_view_operational_settings(): void
    {
        $response = $this->actingAs($this->admin)->get(route('settings.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Masters/Settings')
            ->has('settings.standard_hours_per_day')
            ->has('settings.overtime_multiplier')
            ->where('settings.standard_hours_per_day', fn($v) => (float)$v === 8.0)
            ->where('settings.overtime_multiplier', fn($v) => (float)$v === 1.5)
        );
    }

    public function test_can_update_operational_settings(): void
    {
        $response = $this->actingAs($this->admin)->post(route('settings.update'), [
            'standard_hours_per_day' => 8.5,
            'overtime_multiplier' => 2.0,
        ]);

        $response->assertSessionHas('success');
        $this->assertEquals(8.5, (float)SystemSetting::get('standard_hours_per_day'));
        $this->assertEquals(2.0, (float)SystemSetting::get('overtime_multiplier'));
    }

    public function test_settings_validation_rejects_out_of_bounds_values(): void
    {
        $response = $this->actingAs($this->admin)->post(route('settings.update'), [
            'standard_hours_per_day' => 25, // max 24
            'overtime_multiplier' => 0.5,   // min 1
        ]);

        $response->assertSessionHasErrors(['standard_hours_per_day', 'overtime_multiplier']);
    }
}
