<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Services\Map\MapService;
use App\Services\Map\Providers\OpenStreetMapProvider;
use App\Services\Map\RoutingService;
use Illuminate\Http\Request;

class MapController extends Controller
{
    public function __construct(
        private readonly MapService $map,
        private readonly RoutingService $routing,
    ) {}

    public function destinations(Request $request)
    {
        $points = $this->map->markers();

        $category = $request->query('category');
        $categoryIds = $this->parseIds($request->query('category_id'));
        $verificationStatus = $request->query('verification_status');
        $bounds = $request->query('bounds');

        $points = array_values(array_filter($points, function (array $point) use ($category, $categoryIds, $verificationStatus, $bounds) {
            if ($category !== null && $point['category_slug'] !== $category) {
                return false;
            }

            if (! empty($categoryIds) && ! in_array($point['category_id'], $categoryIds, true)) {
                return false;
            }

            if ($verificationStatus !== null && $point['verification_status'] !== $verificationStatus) {
                return false;
            }

            if ($bounds !== null && ! $this->withinBounds($point, $bounds)) {
                return false;
            }

            return true;
        }));

        return response()->json([
            'data' => $points,
            'message' => 'Success',
        ]);
    }

    public function config(OpenStreetMapProvider $provider)
    {
        return response()->json([
            'data' => $provider->tileConfig(),
            'message' => 'Success',
        ]);
    }

    public function directions(Request $request)
    {
        $data = $request->validate([
            'from_lat' => ['required', 'numeric'],
            'from_lng' => ['required', 'numeric'],
            'to_lat' => ['required', 'numeric'],
            'to_lng' => ['required', 'numeric'],
        ]);

        $route = $this->routing->route(
            (float) $data['from_lat'],
            (float) $data['from_lng'],
            (float) $data['to_lat'],
            (float) $data['to_lng'],
        );

        return response()->json([
            'data' => $route,
            'message' => 'Success',
        ]);
    }

    /**
     * @return array<int, string>
     */
    private function parseIds(mixed $value): array
    {
        if (empty($value)) {
            return [];
        }

        $parts = is_array($value) ? $value : explode(',', (string) $value);

        return array_values(array_filter(array_map('trim', $parts), fn ($id) => $id !== ''));
    }

    private function withinBounds(array $point, mixed $bounds): bool
    {
        if (! is_string($bounds)) {
            return true;
        }

        $parts = array_map('trim', explode(',', $bounds));

        if (count($parts) !== 4) {
            return true;
        }

        [$minLat, $minLng, $maxLat, $maxLng] = array_map('floatval', $parts);

        return $point['latitude'] >= $minLat
            && $point['latitude'] <= $maxLat
            && $point['longitude'] >= $minLng
            && $point['longitude'] <= $maxLng;
    }
}
