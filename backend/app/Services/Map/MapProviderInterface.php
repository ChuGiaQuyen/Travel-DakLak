<?php

namespace App\Services\Map;

interface MapProviderInterface
{
    /**
     * Tile layer configuration consumed by the frontend map component.
     *
     * @return array{tile_url: string, attribution: string, max_zoom: int, supports_directions: bool}
     */
    public function tileConfig(): array;

    public function supportsDirections(): bool;
}
