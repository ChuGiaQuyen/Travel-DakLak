<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Services\AI\ChatService;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function __construct(
        private readonly ChatService $chat,
    ) {}

    public function chat(Request $request)
    {
        $data = $request->validate([
            'message' => 'required|string|max:2000',
            'session_id' => 'nullable|integer',
        ]);

        $session = null;
        if (! empty($data['session_id']) && $request->user() !== null) {
            $session = $request->user()->chatSessions()->find($data['session_id']);
        }

        $result = $this->chat->answer($data['message'], $session);

        return response()->json([
            'data' => [
                'response' => $result['content'],
                'sources' => $result['sources'],
                'degraded' => $result['degraded'],
                'session_id' => $session?->id,
            ],
            'message' => 'Success',
        ]);
    }
}
