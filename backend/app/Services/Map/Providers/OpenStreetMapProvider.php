<?php

namespace App\Services\Map\Providers;

use App\Services\Map\MapProviderInterface;

/**
 * OpenStreetMap provider: free, no API key required.
 * Directions are not provided by this adapter (routing is handled separately).
 */
class OpenStreetMapProvider implements MapProviderInterface
{
    public function tileConfig(): array
    {
        return [
            'tile_url' => 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            'attribution' => '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            'max_zoom' => 19,
            'supports_directions' => false,
        ];
    }

    public function supportsDirections(): bool
    {
        return false;
    }
}
