<?php

namespace App\Policies;

use App\Models\Itinerary;
use App\Models\User;

class ItineraryPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Itinerary $itinerary): bool
    {
        return $itinerary->user_id === $user->id || $user->can('manage users');
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Itinerary $itinerary): bool
    {
        return $itinerary->user_id === $user->id;
    }

    public function delete(User $user, Itinerary $itinerary): bool
    {
        return $itinerary->user_id === $user->id;
    }

    public function restore(User $user, Itinerary $itinerary): bool
    {
        return $itinerary->user_id === $user->id;
    }

    public function forceDelete(User $user, Itinerary $itinerary): bool
    {
        return $itinerary->user_id === $user->id;
    }
}
