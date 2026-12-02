<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\DestinationResource;
use App\Models\Destination;
use Illuminate\Http\Request;

class DestinationController extends Controller
{
    public function index(Request $request)
    {
        $query = Destination::where('status', 'published')
            ->with(['category', 'images'])
            ->published();

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Category filter
        if ($request->filled('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        // Province filter
        if ($request->filled('province')) {
            $query->where('province_name', $request->province);
        }

        // Verification status filter
        if ($request->filled('verification_status')) {
            $query->where('verification_status', $request->verification_status);
        }

        // Sorting
        $sort = $request->string('sort', 'relevant');
        $allowedSorts = ['relevant', 'name', 'updated_at'];
        if (in_array($sort, $allowedSorts)) {
            match ($sort) {
                'name' => $query->orderBy('name'),
                'updated_at' => $query->orderBy('updated_at', 'desc'),
                default => $query->orderBy('updated_at', 'desc'),
            };
        }

        $perPage = min($request->integer('per_page', 12), 50);
        $destinations = $query->paginate($perPage);

        return response()->json([
            'data' => DestinationResource::collection($destinations->items()),
            'meta' => [
                'current_page' => $destinations->currentPage(),
                'last_page' => $destinations->lastPage(),
                'per_page' => $destinations->perPage(),
                'total' => $destinations->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function show(Request $request, string $slug)
    {
        $destination = Destination::where('slug', $slug)
            ->where('status', 'published')
            ->with(['category', 'images'])
            ->firstOrFail();

        // Load related destinations (same category, excluding current)
        $related = Destination::where('category_id', $destination->category_id)
            ->where('status', 'published')
            ->where('id', '!=', $destination->id)
            ->with(['category', 'images'])
            ->limit(6)
            ->get();

        return response()->json([
            'data' => new DestinationResource($destination),
            'related' => DestinationResource::collection($related),
            'message' => 'Success',
        ]);
    }
}
