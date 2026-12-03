<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminArticleTest extends TestCase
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

    public function test_admin_can_create_article(): void
    {
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/articles', [
            'title' => 'Cẩm nang Buôn Ma Thuột',
            'slug' => 'cam-nang-buon-ma-thuot',
            'excerpt' => 'Tóm tắt',
            'content' => '<p>Nội dung bài viết</p>',
            'author_id' => $this->admin->id,
            'status' => 'draft',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Cẩm nang Buôn Ma Thuột')
            ->assertJsonPath('data.status', 'draft');

        $this->assertDatabaseHas('articles', ['slug' => 'cam-nang-buon-ma-thuot']);
    }

    public function test_admin_create_article_requires_title_slug_content(): void
    {
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/articles', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'slug', 'content']);
    }

    public function test_admin_can_publish_article_with_published_at(): void
    {
        $article = Article::factory()->draft()->create(['slug' => 'dang-nhap']);

        Sanctum::actingAs($this->admin);

        $response = $this->putJson("/api/v1/admin/articles/{$article->slug}", [
            'status' => 'published',
            'published_at' => now()->toDateString(),
        ]);

        $response->assertOk()
            ->assertJsonPath('data.status', 'published');

        $this->assertNotNull($article->fresh()->published_at);
    }

    public function test_admin_can_update_and_delete_article(): void
    {
        $article = Article::factory()->published()->create(['slug' => 'bai-viet']);

        Sanctum::actingAs($this->admin);

        $this->putJson("/api/v1/admin/articles/{$article->slug}", [
            'title' => 'Tiêu đề mới',
        ])->assertOk()->assertJsonPath('data.title', 'Tiêu đề mới');

        $this->deleteJson("/api/v1/admin/articles/{$article->slug}")->assertOk();

        $this->assertDatabaseMissing('articles', ['id' => $article->id]);
    }

    public function test_admin_index_can_filter_by_status_and_search(): void
    {
        Article::factory()->published()->create(['title' => 'Bài xuất bản', 'slug' => 'b1']);
        Article::factory()->draft()->create(['title' => 'Bài nháp', 'slug' => 'b2']);

        Sanctum::actingAs($this->admin);

        $this->getJson('/api/v1/admin/articles?status=published')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/admin/articles?search=b2')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_non_admin_cannot_access_admin_articles(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/articles')->assertForbidden();
    }

    public function test_guest_cannot_access_admin_articles(): void
    {
        $this->getJson('/api/v1/admin/articles')->assertUnauthorized();
    }
}
