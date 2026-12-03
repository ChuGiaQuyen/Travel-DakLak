<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index(Request $request)
    {
        $query = Article::query()->with('author:id,name');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $articles = $query->latest()->paginate(20);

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

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:articles,slug',
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'cover_image' => 'nullable|url',
            'author_id' => 'nullable|exists:users,id',
            'status' => 'sometimes|in:draft,published,archived',
            'published_at' => 'nullable|date',
        ]);

        $article = Article::create($this->withPublishedAt($data));

        return response()->json([
            'data' => new ArticleResource($article),
            'message' => 'Tạo bài viết thành công',
        ], 201);
    }

    public function show(Request $request, string $slug)
    {
        $article = Article::where('slug', $slug)->with('author:id,name')->firstOrFail();

        return response()->json([
            'data' => new ArticleResource($article),
            'message' => 'Success',
        ]);
    }

    public function update(Request $request, string $slug)
    {
        $article = Article::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:255|unique:articles,slug,'.$article->id,
            'excerpt' => 'nullable|string',
            'content' => 'sometimes|string',
            'cover_image' => 'nullable|url',
            'author_id' => 'nullable|exists:users,id',
            'status' => 'sometimes|in:draft,published,archived',
            'published_at' => 'nullable|date',
        ]);

        $article->update($this->withPublishedAt($data));

        return response()->json([
            'data' => new ArticleResource($article),
            'message' => 'Cập nhật bài viết thành công',
        ]);
    }

    /**
     * When publishing without an explicit date, default published_at to now
     * so the article becomes visible to the public listing.
     */
    private function withPublishedAt(array $data): array
    {
        if (($data['status'] ?? null) === 'published' && empty($data['published_at'])) {
            $data['published_at'] = now();
        }

        return $data;
    }

    public function destroy(Request $request, string $slug)
    {
        $article = Article::where('slug', $slug)->firstOrFail();
        $article->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa bài viết thành công',
        ]);
    }
}
