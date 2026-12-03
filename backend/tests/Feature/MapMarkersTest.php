<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\DestinationImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MapMarkersTest extends TestCase
{
    use RefreshDatabase;

    public function test_markers_returns_only_published_destinations_with_coordinates(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->create(['category_id' => $category->id]);
        Destination::factory()->draft()->create(['category_id' => $category->id]);
        Destination::factory()->published()->create(['category_id' => $category->id, 'latitude' => null]);

        $this->getJson('/api/v1/map/destinations')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('message', 'Success');
    }

    public function test_markers_returns_flat_point_shape(): void
    {
        $category = Category::factory()->create(['name' => 'Thiên nhiên', 'slug' => 'thien-nhien', 'icon' => '🌿']);
        $destination = Destination::factory()->published()->create([
            'category_id' => $category->id,
            'latitude' => 12.5,
            'longitude' => 108.5,
        ]);
        DestinationImage::create([
            'destination_id' => $destination->id,
            'image_url' => 'https://example.com/thumb.jpg',
            'sort_order' => 0,
        ]);

        $this->getJson('/api/v1/map/destinations')
            ->assertOk()
            ->assertJsonPath('data.0.latitude', 12.5)
            ->assertJsonPath('data.0.longitude', 108.5)
            ->assertJsonPath('data.0.category_id', (string) $category->id)
            ->assertJsonPath('data.0.category_name', 'Thiên nhiên')
            ->assertJsonPath('data.0.category_slug', 'thien-nhien')
            ->assertJsonPath('data.0.category_icon', '🌿')
            ->assertJsonPath('data.0.thumbnail', 'https://example.com/thumb.jpg');
    }

    public function test_markers_filters_by_category_id_csv(): void
    {
        $nature = Category::factory()->create();
        $culture = Category::factory()->create();
        Destination::factory()->published()->create(['category_id' => $nature->id, 'slug' => 'd-nature']);
        Destination::factory()->published()->create(['category_id' => $culture->id, 'slug' => 'd-culture']);

        $this->getJson('/api/v1/map/destinations?category_id='.$nature->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'd-nature');
    }

    public function test_markers_filters_by_category_slug(): void
    {
        $nature = Category::factory()->create(['slug' => 'thien-nhien']);
        $culture = Category::factory()->create(['slug' => 'van-hoa']);
        Destination::factory()->published()->create(['category_id' => $nature->id, 'slug' => 'd-nature']);
        Destination::factory()->published()->create(['category_id' => $culture->id, 'slug' => 'd-culture']);

        $this->getJson('/api/v1/map/destinations?category=van-hoa')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'd-culture');
    }

    public function test_markers_filters_by_verification_status(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->verified()->create(['category_id' => $category->id, 'slug' => 'd-verified']);
        Destination::factory()->published()->create(['category_id' => $category->id, 'slug' => 'd-unverified']);

        $this->getJson('/api/v1/map/destinations?verification_status=verified')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'd-verified');
    }

    public function test_markers_filters_by_bounds(): void
    {
        $category = Category::factory()->create();
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'slug' => 'inside',
            'latitude' => 12.0,
            'longitude' => 108.0,
        ]);
        Destination::factory()->published()->create([
            'category_id' => $category->id,
            'slug' => 'outside',
            'latitude' => 20.0,
            'longitude' => 110.0,
        ]);

        $this->getJson('/api/v1/map/destinations?bounds=11,107,13,109')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'inside');
    }
}
