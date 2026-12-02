<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\Request;

class MapController extends Controller
{
    public function destinations(Request $request)
    {
        $query = Destination::where('status', 'published')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('id', 'name', 'slug', 'latitude', 'longitude', 'category_id', 'short_description', 'verification_status')
            ->with('category:id,name,slug,icon');

        if ($request->filled('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->filled('verification_status')) {
            $query->where('verification_status', $request->verification_status);
        }

        $destinations = $query->get()->map(function ($destination) {
            return [
                'id' => $destination->id,
                'name' => $destination->name,
                'slug' => $destination->slug,
                'coordinates' => [
                    'lat' => (float) $destination->latitude,
                    'lng' => (float) $destination->longitude,
                ],
                'category' => $destination->category ? [
                    'id' => $destination->category->id,
                    'name' => $destination->category->name,
                    'slug' => $destination->category->slug,
                    'icon' => $destination->category->icon,
                ] : null,
                'short_description' => $destination->short_description,
                'verification_status' => $destination->verification_status,
            ];
        });

        return response()->json([
            'data' => $destinations,
            'message' => 'Success',
        ]);
    }
}
