<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChatSessionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'context' => $this->context,
            'messages_count' => $this->whenCounted('messages'),
            'last_message' => $this->whenLoaded('messages', fn () => $this->messages->last() ? new ChatMessageResource($this->messages->last()) : null),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
