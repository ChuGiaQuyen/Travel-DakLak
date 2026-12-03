<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItineraryDayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'itinerary_id' => $this->itinerary_id,
            'day_number' => $this->day_number,
            'date' => $this->date?->toISOString(),
            'notes' => $this->notes,
            'items' => ItineraryItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
