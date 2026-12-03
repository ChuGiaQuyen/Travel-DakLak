<?php

namespace App\Http\Controllers\Api\V1\User;

use App\Http\Controllers\Controller;
use App\Http\Resources\ChatMessageResource;
use App\Http\Resources\ChatSessionResource;
use App\Services\AI\ChatService;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function __construct(
        private readonly ChatService $chat,
    ) {}

    public function index(Request $request)
    {
        $sessions = $request->user()
            ->chatSessions()
            ->withCount('messages')
            ->latest()
            ->paginate(20);

        return response()->json([
            'data' => ChatSessionResource::collection($sessions->items()),
            'meta' => [
                'current_page' => $sessions->currentPage(),
                'last_page' => $sessions->lastPage(),
                'per_page' => $sessions->perPage(),
                'total' => $sessions->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'nullable|string|max:255',
            'initial_message' => 'nullable|string|max:2000',
        ]);

        $session = $request->user()->chatSessions()->create([
            'title' => $request->title ?? 'Cuộc hội thoại mới',
            'context' => [],
        ]);

        if ($request->filled('initial_message')) {
            $session->messages()->create([
                'role' => 'user',
                'content' => $request->initial_message,
            ]);

            $result = $this->chat->answer($request->initial_message, $session);

            $session->messages()->create([
                'role' => 'assistant',
                'content' => $result['content'],
                'metadata' => ['sources' => $result['sources'], 'degraded' => $result['degraded']],
            ]);
        }

        return response()->json([
            'data' => new ChatSessionResource($session->load('messages')),
            'message' => 'Tạo cuộc hội thoại thành công',
        ], 201);
    }

    public function messages(Request $request, int $id)
    {
        $session = $request->user()->chatSessions()->findOrFail($id);
        $messages = $session->messages()->latest()->paginate(50);

        return response()->json([
            'data' => ChatMessageResource::collection($messages->items()),
            'meta' => [
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
                'per_page' => $messages->perPage(),
                'total' => $messages->total(),
            ],
            'message' => 'Success',
        ]);
    }

    public function sendMessage(Request $request, int $id)
    {
        $session = $request->user()->chatSessions()->findOrFail($id);

        $request->validate([
            'message' => 'required|string|max:2000',
        ]);

        $userMessage = $session->messages()->create([
            'role' => 'user',
            'content' => $request->message,
        ]);

        $result = $this->chat->answer($request->message, $session);

        $assistantMessage = $session->messages()->create([
            'role' => 'assistant',
            'content' => $result['content'],
            'metadata' => ['sources' => $result['sources'], 'degraded' => $result['degraded']],
        ]);

        return response()->json([
            'data' => [
                'user_message' => new ChatMessageResource($userMessage),
                'assistant_message' => new ChatMessageResource($assistantMessage),
            ],
            'message' => 'Success',
        ]);
    }
}
