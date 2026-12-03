<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\Destination;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'data' => [
                'statistics' => [
                    'destinations' => [
                        'total' => Destination::count(),
                        'published' => Destination::where('status', 'published')->count(),
                        'draft' => Destination::where('status', 'draft')->count(),
                        'verified' => Destination::where('verification_status', 'verified')->count(),
                    ],
                    'articles' => [
                        'total' => Article::count(),
                        'published' => Article::where('status', 'published')->count(),
                        'draft' => Article::where('status', 'draft')->count(),
                    ],
                    'users' => [
                        'total' => User::count(),
                        'admins' => User::where('role', 'admin')->count(),
                        'editors' => User::where('role', 'editor')->count(),
                        'regular' => User::where('role', 'user')->count(),
                    ],
                    'categories' => [
                        'total' => Category::count(),
                        'active' => Category::where('is_active', true)->count(),
                    ],
                ],
                'recent_destinations' => Destination::latest()->take(5)->get(['id', 'name', 'slug', 'status', 'verification_status', 'created_at']),
                'recent_articles' => Article::latest()->take(5)->get(['id', 'title', 'slug', 'status', 'created_at']),
                'recent_users' => User::latest()->take(5)->get(['id', 'name', 'email', 'role', 'created_at']),
            ],
            'message' => 'Success',
        ]);
    }
}
