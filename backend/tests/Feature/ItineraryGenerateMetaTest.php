<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ItineraryGenerateMetaTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);
    }

    public function test_generate_returns_meta_contract_consumed_by_frontend(): void
    {
        config()->set('services.routing.provider', null);

        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Known',
            'slug' => 'known',
            'ticket_price_min' => 30000,
            'ticket_price_max' => 30000,
        ]);
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Unknown',
            'slug' => 'unknown',
            'ticket_price_min' => null,
            'ticket_price_max' => null,
        ]);

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
            'preferences' => ['pace' => 'packed', 'interests' => ['nature']],
        ])->assertCreated();

        $response->assertJsonStructure([
            'data' => ['id', 'estimated_total', 'days'],
            'meta' => ['costs_unknown_count', 'warnings', 'data_sources'],
        ]);

        $meta = $response->json('meta');
        $this->assertGreaterThanOrEqual(1, $meta['costs_unknown_count']);
        $this->assertNotEmpty($meta['warnings']);
        $this->assertSame('none', $meta['data_sources']['routing']);

        // The no-routing warning must be present so the UI can hide travel times.
        $this->assertContains(
            'Không có nguồn routing nên không hiển thị khoảng cách/thời gian di chuyển.',
            $meta['warnings']
        );
    }

    public function test_generate_omits_routing_warning_when_provider_configured(): void
    {
        config()->set('services.routing.provider', 'osrm');
        config()->set('services.routing.key', 'test-key');

        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Alpha',
            'slug' => 'alpha',
            'ticket_price_min' => 10000,
            'ticket_price_max' => 10000,
        ]);

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
        ])->assertCreated();

        $warnings = $response->json('meta.warnings');
        $this->assertNotContains(
            'Không có nguồn routing nên không hiển thị khoảng cách/thời gian di chuyển.',
            $warnings ?? []
        );
        $this->assertSame('available', $response->json('meta.data_sources.routing'));
    }
}
