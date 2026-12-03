<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicArticleTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_index_returns_only_published_articles(): void
    {
        $author = User::factory()->create();
        Article::factory()->published()->count(2)->create(['author_id' => $author->id]);
        Article::factory()->draft()->create(['author_id' => $author->id]);

        $this->getJson('/api/v1/articles')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_public_index_excludes_scheduled_future_articles(): void
    {
        $author = User::factory()->create();
        Article::factory()->create([
            'author_id' => $author->id,
            'status' => 'published',
            'published_at' => now()->addWeek(),
        ]);

        $this->getJson('/api/v1/articles')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_public_index_supports_search(): void
    {
        $author = User::factory()->create();
        Article::factory()->published()->create(['author_id' => $author->id, 'title' => 'Ẩm thực Đắk Lắk', 'slug' => 'am-thuc']);
        Article::factory()->published()->create(['author_id' => $author->id, 'title' => 'Cà phê Buôn Ma Thuột', 'slug' => 'ca-phe']);

        $this->getJson('/api/v1/articles?search=Ẩm thực')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'am-thuc');
    }

    public function test_public_show_returns_published_article_with_content(): void
    {
        $author = User::factory()->create();
        Article::factory()->published()->create([
            'author_id' => $author->id,
            'slug' => 'bai-chi-tiet',
            'content' => '<p>Nội dung chi tiết</p>',
        ]);

        $this->getJson('/api/v1/articles/bai-chi-tiet')
            ->assertOk()
            ->assertJsonPath('data.slug', 'bai-chi-tiet')
            ->assertJsonPath('data.content', '<p>Nội dung chi tiết</p>');
    }

    public function test_public_show_hides_draft_article(): void
    {
        $author = User::factory()->create();
        Article::factory()->draft()->create(['author_id' => $author->id, 'slug' => 'an-bai']);

        $this->getJson('/api/v1/articles/an-bai')->assertNotFound();
    }
}
