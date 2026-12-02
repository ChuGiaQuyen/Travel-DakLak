<?php

namespace App\Http\Controllers\Api\V1\User;

use App\Http\Controllers\Controller;
use App\Http\Resources\ItineraryResource;
use Illuminate\Http\Request;

class ItineraryController extends Controller
{
    public function index(Request $request)
    {
        $itineraries = $request->user()
            ->itineraries()
            ->with(['days.items.destination'])
            ->latest()
            ->paginate(10);

        return response()->json([
            'data' => ItineraryResource::collection($itineraries->items()),
            'meta' => [
                'current_page' => $itineraries->currentPage(),
                'last_page' => $itineraries->lastPage(),
                'per_page' => $itineraries->perPage(),
                'total' => $itineraries->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'origin' => 'nullable|string|max:255',
            'people_count' => 'required|integer|min:1|max:20',
            'budget' => 'nullable|integer|min:0',
            'transport' => 'nullable|string|in:motorbike,car,bus,bicycle',
            'preferences' => 'nullable|array',
            'status' => 'nullable|in:draft,generated,saved,archived',
        ]);

        $itinerary = $request->user()->itineraries()->create($request->validated());

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'message' => 'Tạo lịch trình thành công',
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $itinerary = $request->user()->itineraries()->with('days.items.destination')->findOrFail($id);

        return response()->json([
            'data' => new ItineraryResource($itinerary),
            'message' => 'Success',
        ]);
    }

    public function update(Request $request, int $id)
    {
        $itinerary = $request->user()->itineraries()->findOrFail($id);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'start_date' => 'sometimes|date',
            'end_date' => 'sometimes|date|after_or_equal:start_date',
            'origin' => 'nullable|string|max:255',
            'people_count' => 'sometimes|integer|min:1|max:20',
            'budget' => 'nullable|integer|min:0',
            'transport' => 'nullable|string|in:motorbike,car,bus,bicycle',
            'preferences' => 'nullable|array',
            'status' => 'nullable|in:draft,generated,saved,archived',
        ]);

        $itinerary->update($request->validated());

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'message' => 'Cập nhật lịch trình thành công',
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $itinerary = $request->user()->itineraries()->findOrFail($id);
        $itinerary->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa lịch trình thành công',
        ]);
    }
}
