<?php

namespace App\Policies;

use App\Models\Article;
use App\Models\User;

class ArticlePolicy
{
    public function viewAny(User $user): bool
    {
        return true; // Public can view published articles
    }

    public function view(User $user, Article $article): bool
    {
        return $article->status === 'published' || $user->can('manage articles');
    }

    public function create(User $user): bool
    {
        return $user->can('manage articles');
    }

    public function update(User $user, Article $article): bool
    {
        return $user->can('manage articles');
    }

    public function delete(User $user, Article $article): bool
    {
        return $user->can('manage articles');
    }

    public function restore(User $user, Article $article): bool
    {
        return $user->can('manage articles');
    }

    public function forceDelete(User $user, Article $article): bool
    {
        return $user->can('manage articles');
    }
}
