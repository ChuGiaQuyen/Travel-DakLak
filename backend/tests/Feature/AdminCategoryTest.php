<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCategoryTest extends TestCase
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

    public function test_admin_can_list_categories(): void
    {
        Category::factory()->count(3)->create();

        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/v1/admin/categories');

        $response->assertOk()
            ->assertJsonPath('message', 'Success')
            ->assertJsonCount(3, 'data');
    }

    public function test_admin_can_create_category(): void
    {
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/categories', [
            'name' => 'Thác nước',
            'slug' => 'thac-nuoc',
            'description' => 'Các thác nước tại Đắk Lắk',
            'icon' => '💧',
            'is_active' => true,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'Thác nước')
            ->assertJsonPath('data.slug', 'thac-nuoc');

        $this->assertDatabaseHas('categories', ['slug' => 'thac-nuoc']);
    }

    public function test_admin_create_category_requires_name_and_slug(): void
    {
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/categories', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'slug']);
    }

    public function test_admin_create_category_rejects_duplicate_slug(): void
    {
        Category::factory()->create(['slug' => 'thac-nuoc']);

        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/categories', [
            'name' => 'Trùng slug',
            'slug' => 'thac-nuoc',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['slug']);
    }

    public function test_admin_can_update_category(): void
    {
        $category = Category::factory()->create(['slug' => 'cu']);

        Sanctum::actingAs($this->admin);

        $response = $this->putJson("/api/v1/admin/categories/{$category->slug}", [
            'name' => 'Cũ đã cập nhật',
            'is_active' => false,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'Cũ đã cập nhật')
            ->assertJsonPath('data.is_active', false);
    }

    public function test_admin_can_delete_category_without_destinations(): void
    {
        $category = Category::factory()->create(['slug' => 'xoa-duoc']);

        Sanctum::actingAs($this->admin);

        $response = $this->deleteJson("/api/v1/admin/categories/{$category->slug}");

        $response->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_admin_cannot_delete_category_with_destinations(): void
    {
        $category = Category::factory()->create(['slug' => 'co-diem-den']);
        $category->destinations()->create([
            'name' => 'Điểm đến A',
            'slug' => 'diem-den-a',
            'status' => 'draft',
        ]);

        Sanctum::actingAs($this->admin);

        $response = $this->deleteJson("/api/v1/admin/categories/{$category->slug}");

        $response->assertStatus(422);
        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_non_admin_cannot_access_admin_categories(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/categories')->assertForbidden();
        $this->postJson('/api/v1/admin/categories', [
            'name' => 'Không được',
            'slug' => 'khong-duoc',
        ])->assertForbidden();
    }

    public function test_guest_cannot_access_admin_categories(): void
    {
        $this->getJson('/api/v1/admin/categories')->assertUnauthorized();
    }
}
