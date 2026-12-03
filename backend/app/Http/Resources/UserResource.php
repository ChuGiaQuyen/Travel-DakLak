<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'email_verified_at' => $this->email_verified_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
            'preferences' => $this->whenLoaded('preferences', function () {
                return [
                    'interests' => $this->preferences->interests ?? [],
                    'budget_range' => $this->preferences->budget_range,
                    'travel_pace' => $this->preferences->travel_pace,
                    'preferred_transport' => $this->preferences->preferred_transport,
                    'adults_count' => $this->preferences->adults_count,
                    'children_count' => $this->preferences->children_count,
                    'special_needs' => $this->preferences->special_needs,
                ];
            }),
        ];
    }
}
