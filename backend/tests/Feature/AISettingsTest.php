<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AISettingsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->admin->assignRole('admin');
    }

    public function test_admin_can_read_ai_settings(): void
    {
        config()->set('services.ai.provider', 'mock');
        config()->set('services.ai.gemini.key', null);

        Sanctum::actingAs($this->admin);

        $this->getJson('/api/v1/admin/ai-settings')
            ->assertOk()
            ->assertJsonPath('data.provider', 'mock')
            ->assertJsonPath('data.gemini.configured', false)
            ->assertJsonStructure([
                'data' => [
                    'provider',
                    'openai' => ['model', 'configured'],
                    'gemini' => ['model', 'configured'],
                    'rate_limit' => ['chat_per_minute'],
                    'timeout',
                ],
            ]);
    }

    public function test_non_admin_cannot_read_ai_settings(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/ai-settings')->assertForbidden();
    }
}
