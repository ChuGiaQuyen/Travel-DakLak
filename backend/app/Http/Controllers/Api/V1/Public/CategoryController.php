<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\DestinationResource;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $categories = Category::where('is_active', true)
            ->withCount(['destinations' => function ($query) {
                $query->where('status', 'published');
            }])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => CategoryResource::collection($categories),
            'message' => 'Success',
        ]);
    }

    public function show(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->withCount(['destinations' => function ($query) {
                $query->where('status', 'published');
            }])
            ->firstOrFail();

        return response()->json([
            'data' => new CategoryResource($category),
            'message' => 'Success',
        ]);
    }

    public function destinations(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)->where('is_active', true)->firstOrFail();

        $query = $category->destinations()
            ->where('status', 'published')
            ->with(['category', 'images']);

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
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
}
