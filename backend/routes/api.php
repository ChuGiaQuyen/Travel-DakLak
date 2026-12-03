<?php

use App\Http\Controllers\Api\V1\Admin\AISettingsController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\ImageController;
use App\Http\Controllers\Api\V1\Admin\ReviewController;
use App\Http\Controllers\Api\V1\Admin\UserController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\ProfileController;
use App\Http\Controllers\Api\V1\Public\AIController;
use App\Http\Controllers\Api\V1\Public\ArticleController;
use App\Http\Controllers\Api\V1\Public\CategoryController;
use App\Http\Controllers\Api\V1\Public\DestinationController;
use App\Http\Controllers\Api\V1\Public\MapController;
use App\Http\Controllers\Api\V1\User\ChatController;
use App\Http\Controllers\Api\V1\User\FavoriteController;
use App\Http\Controllers\Api\V1\User\ItineraryController;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Controllers\CsrfCookieController;

Route::prefix('v1')->group(function () {
    // Health check
    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0',
    ]));

    // Public API routes
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);
    Route::get('/categories/{slug}/destinations', [CategoryController::class, 'destinations']);

    Route::get('/destinations', [DestinationController::class, 'index']);
    Route::get('/destinations/{slug}', [DestinationController::class, 'show']);
    Route::get('/destinations/{slug}/reviews', [App\Http\Controllers\Api\V1\User\ReviewController::class, 'index']);
    Route::post('/destinations/{slug}/reviews', [App\Http\Controllers\Api\V1\User\ReviewController::class, 'store'])->middleware('auth:sanctum');

    Route::get('/articles', [ArticleController::class, 'index']);
    Route::get('/articles/{slug}', [ArticleController::class, 'show']);

    Route::get('/map/destinations', [MapController::class, 'destinations']);
    Route::get('/map/config', [MapController::class, 'config']);
    Route::get('/map/directions', [MapController::class, 'directions']);

    // AI routes
    Route::post('/ai/chat', [AIController::class, 'chat'])->middleware('throttle:ai-chat');

    // Auth routes
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:auth-register');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:auth-login');
    Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('/auth/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

    // Protected user routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::put('/account/profile', [ProfileController::class, 'update']);
        Route::put('/account/preferences', [ProfileController::class, 'updatePreferences']);

        Route::get('/favorites', [FavoriteController::class, 'index']);
        Route::post('/favorites', [FavoriteController::class, 'store']);
        Route::delete('/favorites/{destinationId}', [FavoriteController::class, 'destroy']);

        Route::put('/reviews/{id}', [App\Http\Controllers\Api\V1\User\ReviewController::class, 'update']);
        Route::delete('/reviews/{id}', [App\Http\Controllers\Api\V1\User\ReviewController::class, 'destroy']);

        Route::get('/itineraries', [ItineraryController::class, 'index']);
        Route::post('/itineraries', [ItineraryController::class, 'store']);
        Route::post('/itineraries/generate', [ItineraryController::class, 'generate'])->middleware('throttle:itinerary-generate');
        Route::get('/itineraries/{id}', [ItineraryController::class, 'show']);
        Route::put('/itineraries/{id}', [ItineraryController::class, 'update']);
        Route::delete('/itineraries/{id}', [ItineraryController::class, 'destroy']);
        Route::post('/itineraries/{id}/regenerate-day', [ItineraryController::class, 'regenerateDay']);
        Route::patch('/itineraries/{id}/items/{itemId}', [ItineraryController::class, 'updateItem']);

        Route::get('/chat-sessions', [ChatController::class, 'index']);
        Route::get('/chat-sessions/{id}/messages', [ChatController::class, 'messages']);
        Route::post('/chat-sessions', [ChatController::class, 'store']);
        Route::post('/chat-sessions/{id}/messages', [ChatController::class, 'sendMessage'])->middleware('throttle:ai-chat');
    });

    // Admin routes
    Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::post('/images/upload', [ImageController::class, 'upload']);
        Route::delete('/images', [ImageController::class, 'destroy']);

        Route::apiResource('categories', App\Http\Controllers\Api\V1\Admin\CategoryController::class);
        Route::apiResource('destinations', App\Http\Controllers\Api\V1\Admin\DestinationController::class);
        Route::apiResource('articles', App\Http\Controllers\Api\V1\Admin\ArticleController::class);
        Route::apiResource('users', UserController::class)->only(['index', 'show', 'update', 'destroy']);
        Route::apiResource('reviews', ReviewController::class)->only(['index', 'update', 'destroy']);

        Route::get('/ai-settings', [AISettingsController::class, 'index']);
        Route::put('/ai-settings', [AISettingsController::class, 'update']);
    });
});

// Sanctum CSRF cookie route for SPA
Route::get('/sanctum/csrf-cookie', [CsrfCookieController::class, 'show']);
