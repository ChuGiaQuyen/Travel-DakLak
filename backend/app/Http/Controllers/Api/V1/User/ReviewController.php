<?php

namespace App\Http\Controllers\Api\V1\User;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\User\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Destination;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request, string $slug)
    {
        $destination = Destination::published()->where('slug', $slug)->firstOrFail();

        $reviews = $destination->reviews()
            ->with('user:id,name,avatar')
            ->paginate(20);

        return response()->json([
            'data' => ReviewResource::collection($reviews->items()),
            'meta' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'per_page' => $reviews->perPage(),
                'total' => $reviews->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function store(StoreReviewRequest $request, string $slug)
    {
        $destination = Destination::published()->where('slug', $slug)->firstOrFail();

        $existing = Review::where('user_id', $request->user()->id)
            ->where('destination_id', $destination->id)
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Bạn đã đánh giá địa điểm này rồi',
            ], 409);
        }

        $review = Review::create([
            'user_id' => $request->user()->id,
            'destination_id' => $destination->id,
            'rating' => $request->validated('rating'),
            'comment' => $request->validated('comment'),
            'status' => 'pending',
        ]);

        return response()->json([
            'data' => new ReviewResource($review->load('user:id,name,avatar')),
            'message' => 'Cảm ơn bạn đã đánh giá. Nội dung đang chờ duyệt.',
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $review = Review::findOrFail($id);

        $this->authorize('update', $review);

        $request->validate([
            'rating' => ['sometimes', 'integer', 'between:1,5'],
            'comment' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);

        $review->update($request->only('rating', 'comment'));
        $review->refresh();

        return response()->json([
            'data' => new ReviewResource($review->load('user:id,name,avatar')),
            'message' => 'Cập nhật đánh giá thành công',
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $review = Review::findOrFail($id);

        $this->authorize('delete', $review);

        $review->delete();

        return response()->json([
            'data' => null,
            'message' => 'Xóa đánh giá thành công',
        ]);
    }
}
