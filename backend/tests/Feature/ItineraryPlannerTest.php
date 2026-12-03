<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ItineraryPlannerTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('services.routing.provider', null);

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);
    }

    private function destination(Category $category, string $name, ?int $price, string $slug): Destination
    {
        return Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => $name,
            'slug' => $slug,
            'ticket_price_min' => $price,
            'ticket_price_max' => $price,
        ]);
    }

    public function test_generate_creates_structured_itinerary_with_backend_total(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Alpha', 30000, 'alpha');
        $this->destination($category, 'Beta', 50000, 'beta');

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 2,
            'budget' => 5000000,
            'preferences' => ['pace' => 'balanced', 'interests' => ['nature']],
        ])->assertCreated();

        $response->assertJsonPath('message', 'Tạo lịch trình thành công')
            ->assertJsonCount(1, 'data.days')
            ->assertJsonPath('data.estimated_total', (30000 + 50000) * 2);

        $item = $response->json('data.days.0.items.0');
        $this->assertNotNull($item['id']);
        $this->assertSame('known', $item['cost_type']);
    }

    public function test_generate_respects_required_and_excluded_constraints(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Must See', 10000, 'must-see');
        $this->destination($category, 'Avoid Me', 10000, 'avoid-me');
        $this->destination($category, 'Optional', 10000, 'optional');

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
            'preferences' => [
                'pace' => 'packed',
                'interests' => ['nature'],
                'required_destinations' => ['Must See'],
                'excluded_destinations' => ['Avoid Me'],
            ],
        ])->assertCreated();

        $names = array_map(fn ($item) => $item['title'], $response->json('data.days.0.items'));
        $this->assertContains('Must See', $names);
        $this->assertNotContains('Avoid Me', $names);
    }

    public function test_unknown_costs_are_not_treated_as_zero(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Known', 40000, 'known');
        $this->destination($category, 'Unknown', null, 'unknown');

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
            'preferences' => ['pace' => 'packed', 'interests' => ['nature']],
        ])->assertCreated();

        $items = $response->json('data.days.0.items');
        $unknownItem = collect($items)->firstWhere('title', 'Unknown');
        $this->assertSame('unknown', $unknownItem['cost_type']);
        $this->assertNull($unknownItem['estimated_cost']);

        // Total only counts the known cost, unknown is not added as 0.
        $this->assertSame(40000, $response->json('data.estimated_total'));
        $this->assertGreaterThanOrEqual(1, $response->json('meta.costs_unknown_count'));
    }

    public function test_no_travel_distance_or_duration_without_routing(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Alpha', 10000, 'alpha');

        $response = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
        ])->assertCreated();

        $item = $response->json('data.days.0.items.0');
        $this->assertNull($item['travel_distance']);
        $this->assertNull($item['travel_duration_minutes']);
    }

    public function test_generate_validates_input(): void
    {
        $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
        ])->assertStatus(422)->assertJsonValidationErrors(['people_count']);
    }

    public function test_regenerate_day_replaces_items(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Alpha', 10000, 'alpha');
        $this->destination($category, 'Beta', 10000, 'beta');

        $generated = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-11',
            'people_count' => 1,
            'preferences' => ['pace' => 'relaxed', 'interests' => ['nature']],
        ])->assertCreated();

        $id = $generated->json('data.id');

        $this->postJson("/api/v1/itineraries/{$id}/regenerate-day", [
            'day_number' => 1,
            'variation' => 1,
        ])->assertOk()->assertJsonCount(2, 'data.days');
    }

    public function test_update_item_replaces_destination_and_recalculates_total(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Alpha', 10000, 'alpha');
        // Draft so it is not part of the generated plan, but can be swapped in.
        $beta = Destination::factory()->draft()->create([
            'category_id' => $category->id,
            'name' => 'Beta',
            'slug' => 'beta',
            'ticket_price_min' => 70000,
            'ticket_price_max' => 70000,
        ]);

        $generated = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
            'preferences' => ['pace' => 'relaxed', 'interests' => ['nature']],
        ])->assertCreated();

        $id = $generated->json('data.id');
        $itemId = $generated->json('data.days.0.items.0.id');

        $this->patchJson("/api/v1/itineraries/{$id}/items/{$itemId}", [
            'destination_id' => $beta->id,
            'estimated_cost' => 70000,
            'cost_type' => 'known',
        ])->assertOk()
            ->assertJsonPath('data.estimated_total', 70000)
            ->assertJsonPath('data.days.0.items.0.title', 'Beta');
    }

    public function test_user_cannot_modify_another_users_itinerary(): void
    {
        $category = Category::factory()->create(['slug' => 'thien-nhien']);
        $this->destination($category, 'Alpha', 10000, 'alpha');

        $generated = $this->postJson('/api/v1/itineraries/generate', [
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-10',
            'people_count' => 1,
        ])->assertCreated();
        $id = $generated->json('data.id');

        Sanctum::actingAs(User::factory()->create());

        $this->postJson("/api/v1/itineraries/{$id}/regenerate-day", ['day_number' => 1])
            ->assertNotFound();
    }
}
