<?php

namespace App\Services\Map;

use Illuminate\Support\Facades\Http;

/**
 * Routing service.
 *
 * Returns directions between two points when a routing provider is configured,
 * otherwise returns null so the frontend can fall back to straight lines / hide
 * the feature gracefully.
 */
class RoutingService
{
    /**
     * Compute a route between two coordinates.
     *
     * @return array{
     *     distance: float,
     *     duration: float,
     *     geometry: array<array{lat: float, lng: float}>
     * }|null
     */
    public function route(float $fromLat, float $fromLng, float $toLat, float $toLng): ?array
    {
        $provider = config('services.routing.provider');

        if (empty($provider)) {
            return null;
        }

        return match ($provider) {
            'osrm' => $this->routeOsr($fromLat, $fromLng, $toLat, $toLng),
            default => null,
        };
    }

    private function routeOsr(float $fromLat, float $fromLng, float $toLat, float $toLng): ?array
    {
        $response = Http::get('https://router.project-osrm.org/route/v1/driving/'."{$fromLng},{$fromLat};{$toLng},{$toLat}", [
            'overview' => 'full',
            'geometries' => 'geojson',
        ]);

        if (! $response->successful()) {
            return null;
        }

        $route = $response->json('routes.0');

        if (empty($route)) {
            return null;
        }

        $geometry = [];
        foreach ($route['geometry']['coordinates'] ?? [] as [$lng, $lat]) {
            $geometry[] = ['lat' => (float) $lat, 'lng' => (float) $lng];
        }

        return [
            'distance' => (float) ($route['distance'] ?? 0) / 1000,
            'duration' => (float) ($route['duration'] ?? 0) / 60,
            'geometry' => $geometry,
        ];
    }
}
