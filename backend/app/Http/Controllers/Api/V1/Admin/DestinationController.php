<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DestinationResource;
use App\Models\Destination;
use Illuminate\Http\Request;

class DestinationController extends Controller
{
    public function index(Request $request)
    {
        $query = Destination::query()->with(['category', 'images']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('verification_status')) {
            $query->where('verification_status', $request->verification_status);
        }

        $destinations = $query->latest()->paginate(20);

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

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:destinations,slug',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'address' => 'nullable|string',
            'province_name' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'opening_hours' => 'nullable|array',
            'ticket_price_min' => 'nullable|integer|min:0',
            'ticket_price_max' => 'nullable|integer|min:0|gte:ticket_price_min',
            'estimated_visit_minutes' => 'nullable|integer|min:0',
            'contact_phone' => 'nullable|string|max:50',
            'verification_status' => 'sometimes|in:verified,unverified,demo',
            'source_name' => 'nullable|string|max:255',
            'source_url' => 'nullable|url',
            'verified_at' => 'nullable|date',
            'status' => 'sometimes|in:draft,published,archived',
            'images' => 'nullable|array',
            'images.*.image_url' => 'required|url',
            'images.*.alt_text' => 'nullable|string|max:255',
            'images.*.sort_order' => 'nullable|integer|min:0',
        ]);

        $destination = Destination::create($request->except('images'));

        if ($request->has('images')) {
            foreach ($request->images as $index => $image) {
                $destination->images()->create(array_merge($image, ['sort_order' => $image['sort_order'] ?? $index]));
            }
        }

        return response()->json([
            'data' => new DestinationResource($destination->load(['category', 'images'])),
            'message' => 'Tạo địa điểm thành công',
        ], 201);
    }

    public function show(Request $request, string $slug)
    {
        $destination = Destination::where('slug', $slug)->with(['category', 'images'])->firstOrFail();

        return response()->json([
            'data' => new DestinationResource($destination),
            'message' => 'Success',
        ]);
    }

    public function update(Request $request, string $slug)
    {
        $destination = Destination::where('slug', $slug)->firstOrFail();

        $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'name' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255|unique:destinations,slug,'.$destination->id,
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'address' => 'nullable|string',
            'province_name' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'opening_hours' => 'nullable|array',
            'ticket_price_min' => 'nullable|integer|min:0',
            'ticket_price_max' => 'nullable|integer|min:0|gte:ticket_price_min',
            'estimated_visit_minutes' => 'nullable|integer|min:0',
            'contact_phone' => 'nullable|string|max:50',
            'verification_status' => 'sometimes|in:verified,unverified,demo',
            'source_name' => 'nullable|string|max:255',
            'source_url' => 'nullable|url',
            'verified_at' => 'nullable|date',
            'status' => 'sometimes|in:draft,published,archived',
        ]);

        $destination->update($request->except('images'));

        if ($request->has('images')) {
            $destination->images()->delete();
            foreach ($request->images as $index => $image) {
                $destination->images()->create(array_merge($image, ['sort_order' => $image['sort_order'] ?? $index]));
            }
        }

        return response()->json([
            'data' => new DestinationResource($destination->load(['category', 'images'])),
            'message' => 'Cập nhật địa điểm thành công',
        ]);
    }

    public function destroy(Request $request, string $slug)
    {
        $destination = Destination::where('slug', $slug)->firstOrFail();
        $destination->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa địa điểm thành công',
        ]);
    }
}
