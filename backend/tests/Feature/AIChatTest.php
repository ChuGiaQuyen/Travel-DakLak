<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use App\Services\AI\AIProviderInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AIChatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Force the deterministic mock provider for local/dev assertions.
        config()->set('services.ai.provider', 'mock');
        config()->set('services.ai.rate_limit.chat_per_minute', 100);
    }

    public function test_chat_answers_are_grounded_in_website_data(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Dray Nur',
            'slug' => 'dray-nur',
            'short_description' => 'Thac nuoc dep o Krong Ana.',
        ]);

        $response = $this->postJson('/api/v1/ai/chat', ['message' => 'Dray Nur'])
            ->assertOk()
            ->assertJsonPath('message', 'Success')
            ->assertJsonPath('data.degraded', false);

        $content = $response->json('data.response');
        $this->assertStringContainsString('Dựa trên dữ liệu có trên website, tôi tìm thấy:', $content);
        $this->assertStringContainsString('Dray Nur', $content);
    }

    public function test_chat_reports_missing_verified_information(): void
    {
        $response = $this->postJson('/api/v1/ai/chat', ['message' => 'zzzunknownplace'])
            ->assertOk()
            ->assertJsonPath('data.degraded', false)
            ->assertJsonCount(0, 'data.sources');

        $this->assertStringContainsString('Tôi không tìm thấy thông tin đã xác minh', $response->json('data.response'));
    }

    public function test_chat_is_rate_limited(): void
    {
        config()->set('services.ai.rate_limit.chat_per_minute', 2);

        $this->postJson('/api/v1/ai/chat', ['message' => 'a'])->assertOk();
        $this->postJson('/api/v1/ai/chat', ['message' => 'b'])->assertOk();
        $this->postJson('/api/v1/ai/chat', ['message' => 'c'])->assertStatus(429);
    }

    public function test_provider_failure_degrades_gracefully(): void
    {
        $this->app->instance(AIProviderInterface::class, new class implements AIProviderInterface
        {
            public function complete(array $conversation, string $systemPrompt, array $context = []): string
            {
                throw new \RuntimeException('provider down');
            }
        });

        $response = $this->postJson('/api/v1/ai/chat', ['message' => 'Dray Nur'])
            ->assertOk()
            ->assertJsonPath('data.degraded', true);

        $this->assertStringContainsString('trợ lý AI tạm thời không khả dụng', $response->json('data.response'));
    }

    public function test_authenticated_chat_persists_session_and_messages(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create();
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Dray Nur',
            'slug' => 'dray-nur',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/chat-sessions', [
            'title' => 'Hỏi về Dray Nur',
            'initial_message' => 'Dray Nur',
        ])->assertCreated();

        $sessionId = $response->json('data.id');

        $this->assertDatabaseHas('chat_sessions', [
            'id' => $sessionId,
            'user_id' => $user->id,
        ]);
        $this->assertDatabaseHas('chat_messages', [
            'chat_session_id' => $sessionId,
            'role' => 'user',
            'content' => 'Dray Nur',
        ]);
        $this->assertDatabaseHas('chat_messages', [
            'chat_session_id' => $sessionId,
            'role' => 'assistant',
        ]);
    }

    public function test_user_cannot_read_another_users_session(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $session = $owner->chatSessions()->create(['title' => 'private', 'context' => []]);

        Sanctum::actingAs($intruder);

        $this->getJson("/api/v1/chat-sessions/{$session->id}/messages")
            ->assertNotFound();
    }
}
