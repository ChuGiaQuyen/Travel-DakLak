<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePreferencesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'interests' => ['nullable', 'array'],
            'interests.*' => ['string', 'in:nature,culture,food,coffee,relax,adventure,family,budget,slow'],
            'budget_range' => ['nullable', 'in:low,medium,high'],
            'travel_pace' => ['nullable', 'in:relaxed,balanced,packed'],
            'preferred_transport' => ['nullable', 'in:motorbike,car,bus,bicycle'],
            'adults_count' => ['nullable', 'integer', 'min:1', 'max:20'],
            'children_count' => ['nullable', 'integer', 'min:0', 'max:10'],
            'special_needs' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
