<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Destination;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UserReviewTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Destination $destination;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->assignRole('user');

        $category = Category::factory()->create();
        $this->destination = Destination::factory()->published()->create([
            'category_id' => $category->id,
            'slug' => 'thac-dray-nur',
        ]);
    }

    public function test_guest_can_list_approved_reviews_for_destination(): void
    {
        Review::factory()->count(3)->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'status' => 'approved',
        ]);
        Review::factory()->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'status' => 'pending',
        ]);

        $response = $this->getJson("/api/v1/destinations/{$this->destination->slug}/reviews");

        $response->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_authenticated_user_can_create_review(): void
    {
        Sanctum::actingAs($this->user);

        $response = $this->postJson("/api/v1/destinations/{$this->destination->slug}/reviews", [
            'rating' => 5,
            'comment' => 'Địa điểm rất đẹp, đáng đến tham quan.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.rating', 5)
            ->assertJsonPath('data.comment', 'Địa điểm rất đẹp, đáng đến tham quan.')
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('reviews', [
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'rating' => 5,
            'status' => 'pending',
        ]);
    }

    public function test_unauthenticated_user_cannot_create_review(): void
    {
        $response = $this->postJson("/api/v1/destinations/{$this->destination->slug}/reviews", [
            'rating' => 5,
            'comment' => 'Test comment',
        ]);

        $response->assertUnauthorized();
    }

    public function test_user_cannot_review_same_destination_twice(): void
    {
        Review::factory()->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'status' => 'approved',
        ]);

        Sanctum::actingAs($this->user);

        $response = $this->postJson("/api/v1/destinations/{$this->destination->slug}/reviews", [
            'rating' => 4,
            'comment' => 'Second review',
        ]);

        $response->assertStatus(409);
    }

    public function test_create_review_validates_rating_range(): void
    {
        Sanctum::actingAs($this->user);

        $response = $this->postJson("/api/v1/destinations/{$this->destination->slug}/reviews", [
            'rating' => 6,
            'comment' => 'Invalid rating',
        ]);

        $response->assertStatus(422);
    }

    public function test_user_can_update_own_review(): void
    {
        $review = Review::factory()->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'rating' => 3,
            'comment' => 'Original comment',
        ]);

        Sanctum::actingAs($this->user);

        $response = $this->putJson("/api/v1/reviews/{$review->id}", [
            'rating' => 4,
            'comment' => 'Updated comment',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.rating', 4)
            ->assertJsonPath('data.comment', 'Updated comment');

        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'rating' => 4,
            'comment' => 'Updated comment',
        ]);
    }

    public function test_user_cannot_update_other_user_review(): void
    {
        $otherUser = User::factory()->create();
        $review = Review::factory()->create([
            'user_id' => $otherUser->id,
            'destination_id' => $this->destination->id,
            'rating' => 3,
        ]);

        Sanctum::actingAs($this->user);

        $response = $this->putJson("/api/v1/reviews/{$review->id}", [
            'rating' => 5,
        ]);

        $response->assertForbidden();
    }

    public function test_user_can_delete_own_review(): void
    {
        $review = Review::factory()->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
        ]);

        Sanctum::actingAs($this->user);

        $response = $this->deleteJson("/api/v1/reviews/{$review->id}");

        $response->assertOk();
        $this->assertDatabaseMissing('reviews', ['id' => $review->id]);
    }

    public function test_user_cannot_delete_other_user_review(): void
    {
        $otherUser = User::factory()->create();
        $review = Review::factory()->create([
            'user_id' => $otherUser->id,
            'destination_id' => $this->destination->id,
        ]);

        Sanctum::actingAs($this->user);

        $response = $this->deleteJson("/api/v1/reviews/{$review->id}");

        $response->assertForbidden();
    }

    public function test_unauthenticated_user_cannot_update_review(): void
    {
        $review = Review::factory()->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
        ]);

        $response = $this->putJson("/api/v1/reviews/{$review->id}", [
            'rating' => 5,
        ]);

        $response->assertUnauthorized();
    }

    public function test_review_index_only_shows_approved_reviews(): void
    {
        Review::factory()->count(2)->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'status' => 'approved',
        ]);
        Review::factory()->count(2)->create([
            'user_id' => $this->user->id,
            'destination_id' => $this->destination->id,
            'status' => 'pending',
        ]);

        $response = $this->getJson("/api/v1/destinations/{$this->destination->slug}/reviews");

        $response->assertOk()->assertJsonCount(2, 'data');
    }
}
