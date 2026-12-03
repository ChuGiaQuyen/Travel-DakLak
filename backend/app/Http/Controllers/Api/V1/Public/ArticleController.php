<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index(Request $request)
    {
        $query = Article::published()
            ->with('author:id,name')
            ->latest('published_at');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        $perPage = min($request->integer('per_page', 10), 50);
        $articles = $query->paginate($perPage);

        return response()->json([
            'data' => ArticleResource::collection($articles->items()),
            'meta' => [
                'current_page' => $articles->currentPage(),
                'last_page' => $articles->lastPage(),
                'per_page' => $articles->perPage(),
                'total' => $articles->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function show(Request $request, string $slug)
    {
        $article = Article::published()
            ->where('slug', $slug)
            ->with('author:id,name')
            ->firstOrFail();

        return response()->json([
            'data' => new ArticleResource($article),
            'message' => 'Success',
        ]);
    }
}
