<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ItineraryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'itinerary_day_id',
        'destination_id',
        'title',
        'description',
        'start_time',
        'end_time',
        'estimated_cost',
        'cost_type',
        'sort_order',
        'travel_distance',
        'travel_duration_minutes',
    ];

    protected function casts(): array
    {
        return [
            'start_time' => 'datetime:H:i',
            'end_time' => 'datetime:H:i',
            'estimated_cost' => 'integer',
            'sort_order' => 'integer',
            'travel_distance' => 'integer',
            'travel_duration_minutes' => 'integer',
        ];
    }

    public function day(): BelongsTo
    {
        return $this->belongsTo(ItineraryDay::class, 'itinerary_day_id');
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }
}
