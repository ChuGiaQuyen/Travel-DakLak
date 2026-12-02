<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $query = Review::query()->with(['user:id,name,email', 'destination:id,name,slug']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $reviews = $query->latest()->paginate(20);

        return response()->json([
            'data' => $reviews->items(),
            'meta' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'per_page' => $reviews->perPage(),
                'total' => $reviews->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function update(Request $request, int $id)
    {
        $review = Review::findOrFail($id);

        $request->validate([
            'status' => 'required|in:pending,approved,rejected',
        ]);

        $review->update($request->only('status'));

        return response()->json([
            'data' => $review->load(['user:id,name,email', 'destination:id,name,slug']),
            'message' => 'Cập nhật trạng thái đánh giá thành công',
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $review = Review::findOrFail($id);
        $review->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa đánh giá thành công',
        ]);
    }
}
