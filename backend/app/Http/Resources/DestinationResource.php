<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DestinationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isDetail = $request->routeIs('api.v1.destinations.show') || $request->routeIs('api.v1.admin.destinations.show');

        $data = [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'category' => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'images' => $this->whenLoaded('images', fn () => DestinationImageResource::collection($this->images)),
            'address' => $this->address,
            'province_name' => $this->province_name,
            'coordinates' => $this->latitude && $this->longitude ? [
                'lat' => (float) $this->latitude,
                'lng' => (float) $this->longitude,
            ] : null,
            'verification_status' => $this->verification_status,
            'source_name' => $this->source_name,
            'source_url' => $this->source_url,
            'verified_at' => $this->verified_at?->toISOString(),
            'status' => $this->status,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];

        if ($isDetail) {
            $data = array_merge($data, [
                'description' => $this->description,
                'opening_hours' => $this->opening_hours,
                'ticket_price_min' => $this->ticket_price_min,
                'ticket_price_max' => $this->ticket_price_max,
                'estimated_visit_minutes' => $this->estimated_visit_minutes,
                'contact_phone' => $this->contact_phone,
            ]);
        }

        return $data;
    }
}
