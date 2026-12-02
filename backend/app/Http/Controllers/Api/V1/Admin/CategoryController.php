<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $categories = $query->withCount('destinations')->latest()->paginate(20);

        return response()->json([
            'data' => CategoryResource::collection($categories->items()),
            'meta' => [
                'current_page' => $categories->currentPage(),
                'last_page' => $categories->lastPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug',
            'description' => 'nullable|string',
            'icon' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        $category = Category::create($request->validated());

        return response()->json([
            'data' => new CategoryResource($category),
            'message' => 'Tạo danh mục thành công',
        ], 201);
    }

    public function show(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)->withCount('destinations')->firstOrFail();

        return response()->json([
            'data' => new CategoryResource($category),
            'message' => 'Success',
        ]);
    }

    public function update(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255|unique:categories,slug,'.$category->id,
            'description' => 'nullable|string',
            'icon' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        $category->update($request->validated());

        return response()->json([
            'data' => new CategoryResource($category),
            'message' => 'Cập nhật danh mục thành công',
        ]);
    }

    public function destroy(Request $request, string $slug)
    {
        $category = Category::where('slug', $slug)->firstOrFail();

        if ($category->destinations()->exists()) {
            return response()->json([
                'message' => 'Không thể xóa danh mục đang có địa điểm',
            ], 422);
        }

        $category->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa danh mục thành công',
        ]);
    }
}
