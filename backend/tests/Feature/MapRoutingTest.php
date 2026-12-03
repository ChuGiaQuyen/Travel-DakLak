<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MapRoutingTest extends TestCase
{
    use RefreshDatabase;

    public function test_directions_returns_null_when_no_provider_configured(): void
    {
        config()->set('services.routing.provider', null);

        $this->getJson('/api/v1/map/directions?from_lat=12.5&from_lng=108.5&to_lat=12.6&to_lng=108.6')
            ->assertOk()
            ->assertJsonPath('message', 'Success')
            ->assertJsonPath('data', null);
    }

    public function test_directions_requires_all_coordinates(): void
    {
        $this->getJson('/api/v1/map/directions?from_lat=12.5')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['from_lng', 'to_lat', 'to_lng']);
    }
}
