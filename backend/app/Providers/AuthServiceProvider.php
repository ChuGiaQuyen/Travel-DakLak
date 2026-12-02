<?php

namespace App\Providers;

use App\Models\Article;
use App\Models\Category;
use App\Models\ChatSession;
use App\Models\Destination;
use App\Models\Favorite;
use App\Models\Itinerary;
use App\Models\Review;
use App\Models\User;
use App\Policies\ArticlePolicy;
use App\Policies\CategoryPolicy;
use App\Policies\ChatSessionPolicy;
use App\Policies\DestinationPolicy;
use App\Policies\FavoritePolicy;
use App\Policies\ItineraryPolicy;
use App\Policies\ReviewPolicy;
use App\Policies\UserPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        Category::class => CategoryPolicy::class,
        Destination::class => DestinationPolicy::class,
        Article::class => ArticlePolicy::class,
        Favorite::class => FavoritePolicy::class,
        Itinerary::class => ItineraryPolicy::class,
        ChatSession::class => ChatSessionPolicy::class,
        Review::class => ReviewPolicy::class,
        User::class => UserPolicy::class,
    ];

    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $this->registerPolicies();
    }
}
