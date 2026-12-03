<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;

class AISettingsController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'data' => [
                'provider' => config('services.ai.provider', 'mock'),
                'openai' => [
                    'model' => config('services.ai.openai.model', 'gpt-4o-mini'),
                    'configured' => ! empty(config('services.ai.openai.key')),
                ],
                'gemini' => [
                    'model' => config('services.ai.gemini.model', 'gemini-1.5-flash'),
                    'configured' => ! empty(config('services.ai.gemini.key')),
                ],
                'rate_limit' => [
                    'chat_per_minute' => config('services.ai.rate_limit.chat_per_minute', 10),
                    'itinerary_per_hour' => config('services.ai.rate_limit.itinerary_per_hour', 5),
                ],
                'timeout' => config('services.ai.timeout', 30),
            ],
            'message' => 'Success',
        ]);
    }

    public function update(Request $request)
    {
        // In a real implementation, this would update .env or a database config table
        // For now, just return the current config
        return response()->json([
            'data' => [
                'message' => 'Cấu hình AI chỉ có thể thay đổi qua biến môi trường (.env). Xem tài liệu để biết thêm chi tiết.',
            ],
            'message' => 'Cấu hình AI được quản lý qua biến môi trường',
        ]);
    }
}
