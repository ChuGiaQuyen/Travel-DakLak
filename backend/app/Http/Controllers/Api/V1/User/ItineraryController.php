<?php

namespace App\Http\Controllers\Api\V1\User;

use App\Http\Controllers\Controller;
use App\Http\Resources\ItineraryResource;
use App\Models\Destination;
use App\Models\Itinerary;
use App\Models\ItineraryItem;
use App\Services\Itinerary\ItineraryPlanner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ItineraryController extends Controller
{
    public function __construct(
        private readonly ItineraryPlanner $planner,
    ) {}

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
        $data = $request->validate([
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

        $itinerary = $request->user()->itineraries()->create($data);
        $this->recalculateTotal($itinerary);

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'message' => 'Tạo lịch trình thành công',
        ], 201);
    }

    /**
     * Generate a structured itinerary from constraints and persist it.
     */
    public function generate(Request $request)
    {
        $data = $request->validate([
            'title' => 'nullable|string|max:255',
            'origin' => 'nullable|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'people_count' => 'required|integer|min:1|max:20',
            'budget' => 'nullable|integer|min:0',
            'transport' => 'nullable|string|in:motorbike,car,bus,bicycle',
            'preferences' => 'nullable|array',
            'preferences.interests' => 'nullable|array',
            'preferences.pace' => 'nullable|in:relaxed,balanced,packed',
            'preferences.required_destinations' => 'nullable',
            'preferences.excluded_destinations' => 'nullable',
            'required_destinations' => 'nullable',
            'excluded_destinations' => 'nullable',
        ]);

        $plan = $this->planner->plan($data);

        $days = (new \DateTime($data['start_date']))->diff(new \DateTime($data['end_date']))->days + 1;
        $title = $data['title'] ?? "Chuyến đi Đắk Lắk {$days} ngày ".($days - 1).' đêm';

        $itinerary = DB::transaction(function () use ($request, $data, $plan, $title) {
            $itinerary = $request->user()->itineraries()->create([
                'title' => $title,
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                'origin' => $data['origin'] ?? null,
                'people_count' => $data['people_count'],
                'budget' => $data['budget'] ?? null,
                'transport' => $data['transport'] ?? null,
                'preferences' => $data['preferences'] ?? null,
                'estimated_total' => $plan['estimated_total'],
                'status' => 'generated',
            ]);

            foreach ($plan['days'] as $day) {
                $createdDay = $itinerary->days()->create([
                    'day_number' => $day['day_number'],
                    'date' => $day['date'],
                    'notes' => $day['notes'],
                ]);

                foreach ($day['items'] as $item) {
                    $createdDay->items()->create($item);
                }
            }

            return $itinerary;
        });

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'meta' => [
                'costs_unknown_count' => $plan['costs_unknown_count'],
                'warnings' => $plan['warnings'],
                'data_sources' => $plan['data_sources'],
            ],
            'message' => 'Tạo lịch trình thành công',
        ], 201);
    }

    /**
     * Regenerate a single day's items, preserving the rest and the constraints.
     */
    public function regenerateDay(Request $request, int $id)
    {
        $itinerary = $request->user()->itineraries()->with('days.items.destination')->findOrFail($id);

        $data = $request->validate([
            'day_number' => 'required|integer|min:1',
            'variation' => 'nullable|integer|min:0',
        ]);

        $day = $itinerary->days()->where('day_number', $data['day_number'])->first();
        if ($day === null) {
            return response()->json(['message' => 'Không tìm thấy ngày trong lịch trình'], 404);
        }

        $plan = $this->planner->plan([
            'start_date' => $itinerary->start_date->format('Y-m-d'),
            'end_date' => $itinerary->end_date->format('Y-m-d'),
            'people_count' => $itinerary->people_count,
            'budget' => $itinerary->budget,
            'preferences' => $itinerary->preferences ?? [],
        ], (int) ($data['variation'] ?? 0));

        $dayPlan = collect($plan['days'])->firstWhere('day_number', $data['day_number']);

        DB::transaction(function () use ($day, $dayPlan, $itinerary) {
            $day->items()->delete();
            foreach ($dayPlan['items'] ?? [] as $item) {
                $day->items()->create($item);
            }
            $this->recalculateTotal($itinerary);
        });

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'message' => 'Tạo lại ngày thành công',
        ]);
    }

    /**
     * Edit/replace a single item (e.g. swap destination) and recalc totals.
     */
    public function updateItem(Request $request, int $id, int $itemId)
    {
        $itinerary = $request->user()->itineraries()->findOrFail($id);

        $item = ItineraryItem::query()
            ->whereHas('day', fn ($q) => $q->where('itinerary_id', $itinerary->id))
            ->findOrFail($itemId);

        $data = $request->validate([
            'destination_id' => 'nullable|exists:destinations,id',
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'estimated_cost' => 'nullable|integer|min:0',
            'cost_type' => 'sometimes|in:known,estimated,unknown',
        ]);

        if (array_key_exists('destination_id', $data) && $data['destination_id'] !== null) {
            $destination = Destination::find($data['destination_id']);
            $data['title'] = $data['title'] ?? $destination?->name ?? $item->title;
        }

        $item->update($data);
        $this->recalculateTotal($itinerary);

        return response()->json([
            'data' => new ItineraryResource($itinerary->load('days.items.destination')),
            'message' => 'Cập nhật điểm đến thành công',
        ]);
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
        $this->recalculateTotal($itinerary);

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

    /**
     * Recompute estimated_total from known/estimated item costs.
     * Unknown (null) costs are excluded, never treated as zero.
     */
    private function recalculateTotal(Itinerary $itinerary): void
    {
        $total = (int) ItineraryItem::query()
            ->whereHas('day', fn ($q) => $q->where('itinerary_id', $itinerary->id))
            ->whereNotNull('estimated_cost')
            ->sum('estimated_cost');

        $itinerary->update(['estimated_total' => $total]);
    }
}
