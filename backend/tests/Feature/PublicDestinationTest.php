<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicDestinationTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_index_returns_only_published_destinations(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->count(2)->create(['category_id' => $category->id]);
        Destination::factory()->draft()->create(['category_id' => $category->id]);
        Destination::factory()->create(['category_id' => $category->id, 'status' => 'archived']);

        $response = $this->getJson('/api/v1/destinations');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('message', 'Success');
    }

    public function test_public_index_supports_search(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Thác Dray Nur',
            'slug' => 'thac-dray-nur',
        ]);
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'name' => 'Hồ Lắk',
            'slug' => 'ho-lak',
        ]);

        $this->getJson('/api/v1/destinations?search=Dray')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'thac-dray-nur');
    }

    public function test_public_index_filters_by_category_slug(): void
    {
        $nature = Category::factory()->create(['slug' => 'thien-nhien']);
        $culture = Category::factory()->create(['slug' => 'van-hoa']);

        Destination::factory()->published()->create(['category_id' => $nature->id, 'slug' => 'd-nature']);
        Destination::factory()->published()->create(['category_id' => $culture->id, 'slug' => 'd-culture']);

        $this->getJson('/api/v1/destinations?category=van-hoa')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'd-culture');
    }

    public function test_public_index_pagination_returns_meta(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->count(15)->create(['category_id' => $category->id]);

        $response = $this->getJson('/api/v1/destinations?per_page=10');

        $response->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.total', 15)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.per_page', 10);
    }

    public function test_public_show_returns_published_destination_with_related(): void
    {
        $category = Category::factory()->create();
        $destination = Destination::factory()->published()->create(['category_id' => $category->id, 'slug' => 'diem-chinh']);
        Destination::factory()->published()->count(3)->create(['category_id' => $category->id]);

        $response = $this->getJson('/api/v1/destinations/diem-chinh');

        $response->assertOk()
            ->assertJsonPath('data.slug', 'diem-chinh')
            ->assertJsonCount(3, 'related');
    }

    public function test_public_show_hides_unpublished_destination(): void
    {
        Destination::factory()->draft()->create(['slug' => 'an-diem']);

        $this->getJson('/api/v1/destinations/an-diem')->assertNotFound();
    }

    public function test_public_show_includes_detail_fields(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'slug' => 'chi-tiet',
            'description' => 'Mô tả chi tiết',
            'ticket_price_min' => 30000,
            'ticket_price_max' => 50000,
        ]);

        $this->getJson('/api/v1/destinations/chi-tiet')
            ->assertOk()
            ->assertJsonPath('data.description', 'Mô tả chi tiết')
            ->assertJsonPath('data.ticket_price_min', 30000)
            ->assertJsonPath('data.ticket_price_max', 50000);
    }
}
