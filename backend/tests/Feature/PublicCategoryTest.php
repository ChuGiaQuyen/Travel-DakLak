<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicCategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_index_returns_only_active_categories(): void
    {
        Category::factory()->count(2)->create(['is_active' => true]);
        Category::factory()->inactive()->create();

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_public_index_counts_only_published_destinations(): void
    {
        $category = Category::factory()->create(['is_active' => true]);
        Destination::factory()->published()->count(2)->create(['category_id' => $category->id]);
        Destination::factory()->draft()->create(['category_id' => $category->id]);

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonPath('data.0.destinations_count', 2);
    }

    public function test_public_show_returns_active_category(): void
    {
        $category = Category::factory()->create(['slug' => 'thac-nuoc', 'is_active' => true]);

        $this->getJson('/api/v1/categories/thac-nuoc')
            ->assertOk()
            ->assertJsonPath('data.slug', 'thac-nuoc');
    }

    public function test_public_show_hides_inactive_category(): void
    {
        Category::factory()->inactive()->create(['slug' => 'an-category']);

        $this->getJson('/api/v1/categories/an-category')->assertNotFound();
    }

    public function test_category_destinations_returns_only_published(): void
    {
        $category = Category::factory()->create(['slug' => 'van-hoa', 'is_active' => true]);
        Destination::factory()->published()->count(2)->create(['category_id' => $category->id]);
        Destination::factory()->draft()->create(['category_id' => $category->id]);

        $this->getJson('/api/v1/categories/van-hoa/destinations')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }
}
