<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItineraryItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'destination_id' => $this->destination_id,
            'title' => $this->title,
            'description' => $this->description,
            'start_time' => $this->start_time?->format('H:i'),
            'end_time' => $this->end_time?->format('H:i'),
            'estimated_cost' => $this->estimated_cost,
            'cost_type' => $this->cost_type,
            'sort_order' => $this->sort_order,
            'travel_distance' => $this->travel_distance,
            'travel_duration_minutes' => $this->travel_duration_minutes,
            'destination' => $this->whenLoaded('destination', fn () => new DestinationResource($this->destination)),
        ];
    }
}
