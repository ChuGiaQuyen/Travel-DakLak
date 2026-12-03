<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminDestinationTest extends TestCase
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

    public function test_admin_can_create_destination_with_images(): void
    {
        $category = Category::factory()->create();

        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/destinations', [
            'category_id' => $category->id,
            'name' => 'Thác Dray Nur',
            'slug' => 'thac-dray-nur',
            'short_description' => 'Thác nước hùng vĩ',
            'status' => 'draft',
            'verification_status' => 'demo',
            'images' => [
                ['image_url' => 'https://example.com/a.jpg', 'alt_text' => 'Ảnh A', 'sort_order' => 0],
                ['image_url' => 'https://example.com/b.jpg', 'alt_text' => 'Ảnh B', 'sort_order' => 1],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'Thác Dray Nur')
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonCount(2, 'data.images');

        $this->assertDatabaseHas('destinations', [
            'slug' => 'thac-dray-nur',
            'status' => 'draft',
            'verification_status' => 'demo',
        ]);
    }

    public function test_admin_create_destination_validates_required_fields(): void
    {
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/destinations', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['category_id', 'name', 'slug']);
    }

    public function test_admin_create_destination_validates_price_range(): void
    {
        $category = Category::factory()->create();

        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/destinations', [
            'category_id' => $category->id,
            'name' => 'Giá sai',
            'slug' => 'gia-sai',
            'ticket_price_min' => 100000,
            'ticket_price_max' => 50000,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['ticket_price_max']);
    }

    public function test_admin_can_publish_and_unpublish_destination_via_status(): void
    {
        $destination = Destination::factory()->draft()->create(['slug' => 'cho-xuat-ban']);

        Sanctum::actingAs($this->admin);

        $this->putJson("/api/v1/admin/destinations/{$destination->slug}", [
            'status' => 'published',
        ])->assertOk()->assertJsonPath('data.status', 'published');

        $this->putJson("/api/v1/admin/destinations/{$destination->slug}", [
            'status' => 'draft',
        ])->assertOk()->assertJsonPath('data.status', 'draft');
    }

    public function test_admin_can_update_destination(): void
    {
        $destination = Destination::factory()->published()->create(['slug' => 'cap-nhat']);

        Sanctum::actingAs($this->admin);

        $response = $this->putJson("/api/v1/admin/destinations/{$destination->slug}", [
            'name' => 'Tên mới',
            'short_description' => 'Mô tả mới',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'Tên mới')
            ->assertJsonPath('data.short_description', 'Mô tả mới');
    }

    public function test_admin_can_delete_destination(): void
    {
        $destination = Destination::factory()->create(['slug' => 'xoa-diem-den']);

        Sanctum::actingAs($this->admin);

        $this->deleteJson("/api/v1/admin/destinations/{$destination->slug}")
            ->assertOk();

        $this->assertDatabaseMissing('destinations', ['id' => $destination->id]);
    }

    public function test_admin_index_can_filter_by_status_and_search(): void
    {
        Destination::factory()->published()->create(['name' => 'Điểm đã xuất bản', 'slug' => 'd1']);
        Destination::factory()->draft()->create(['name' => 'Điểm nháp', 'slug' => 'd2']);

        Sanctum::actingAs($this->admin);

        $this->getJson('/api/v1/admin/destinations?status=published')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Điểm đã xuất bản');

        $this->getJson('/api/v1/admin/destinations?search=d2')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_non_admin_cannot_access_admin_destinations(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/destinations')->assertForbidden();
    }

    public function test_guest_cannot_access_admin_destinations(): void
    {
        $this->getJson('/api/v1/admin/destinations')->assertUnauthorized();
    }
}
