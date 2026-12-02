<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItineraryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'start_date' => $this->start_date?->toISOString(),
            'end_date' => $this->end_date?->toISOString(),
            'origin' => $this->origin,
            'people_count' => $this->people_count,
            'budget' => $this->budget,
            'transport' => $this->transport,
            'preferences' => $this->preferences,
            'estimated_total' => $this->estimated_total,
            'status' => $this->status,
            'days' => ItineraryDayResource::collection($this->whenLoaded('days')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
