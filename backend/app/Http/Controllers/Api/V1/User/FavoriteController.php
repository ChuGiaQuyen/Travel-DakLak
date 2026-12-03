<?php

namespace App\Http\Controllers\Api\V1\User;

use App\Http\Controllers\Controller;
use App\Http\Resources\FavoriteResource;
use App\Models\Favorite;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()
            ->favorites()
            ->with(['destination.category', 'destination.images'])
            ->latest()
            ->paginate(12);

        return response()->json([
            'data' => FavoriteResource::collection($favorites->items()),
            'meta' => [
                'current_page' => $favorites->currentPage(),
                'last_page' => $favorites->lastPage(),
                'per_page' => $favorites->perPage(),
                'total' => $favorites->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'destination_id' => 'required|exists:destinations,id',
        ]);

        $favorite = Favorite::firstOrCreate([
            'user_id' => $request->user()->id,
            'destination_id' => $request->destination_id,
        ]);

        return response()->json([
            'data' => new FavoriteResource($favorite->load('destination.category', 'destination.images')),
            'message' => 'Đã thêm vào yêu thích',
        ], 201);
    }

    public function destroy(Request $request, int $destinationId)
    {
        $deleted = $request->user()
            ->favorites()
            ->where('destination_id', $destinationId)
            ->delete();

        if (! $deleted) {
            return response()->json([
                'message' => 'Không tìm thấy trong danh sách yêu thích',
            ], 404);
        }

        return response()->json([
            'data' => null,
            'message' => 'Đã xóa khỏi yêu thích',
        ]);
    }
}
