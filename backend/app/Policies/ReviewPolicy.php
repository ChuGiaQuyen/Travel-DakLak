<?php

namespace App\Policies;

use App\Models\Review;
use App\Models\User;

class ReviewPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('manage reviews');
    }

    public function view(User $user, Review $review): bool
    {
        return $review->user_id === $user->id || $user->can('manage reviews');
    }

    public function create(User $user): bool
    {
        return true; // Authenticated users can create reviews
    }

    public function update(User $user, Review $review): bool
    {
        return $review->user_id === $user->id || $user->can('manage reviews');
    }

    public function delete(User $user, Review $review): bool
    {
        return $review->user_id === $user->id || $user->can('manage reviews');
    }

    public function moderate(User $user, Review $review): bool
    {
        return $user->can('manage reviews');
    }
}
