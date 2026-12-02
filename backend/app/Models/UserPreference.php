<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserPreference extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'interests',
        'budget_range',
        'travel_pace',
        'preferred_transport',
        'adults_count',
        'children_count',
        'special_needs',
    ];

    protected function casts(): array
    {
        return [
            'interests' => 'array',
            'adults_count' => 'integer',
            'children_count' => 'integer',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
