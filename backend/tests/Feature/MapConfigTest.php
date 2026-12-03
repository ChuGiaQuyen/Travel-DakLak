<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MapConfigTest extends TestCase
{
    use RefreshDatabase;

    public function test_config_returns_openstreetmap_tile_config(): void
    {
        $this->getJson('/api/v1/map/config')
            ->assertOk()
            ->assertJsonPath('message', 'Success')
            ->assertJsonPath('data.supports_directions', false)
            ->assertJsonStructure([
                'data' => [
                    'tile_url',
                    'attribution',
                    'max_zoom',
                    'supports_directions',
                ],
            ]);
    }
}
