<?php

namespace App\Services\AI;

use App\Models\ChatSession;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Orchestrates an AI chat turn: retrieve grounded data, build the system
 * prompt, call the active provider, and degrade gracefully on failure.
 */
class ChatService
{
    public function __construct(
        private readonly AIProviderInterface $provider,
        private readonly DestinationRetriever $retriever,
    ) {}

    /**
     * @return array{content: string, sources: array<int, array<string, mixed>>, degraded: bool}
     */
    public function answer(string $message, ?ChatSession $session = null): array
    {
        $context = $this->retriever->retrieve($message);
        $sources = array_merge($context['destinations'], $context['articles']);

        $conversation = [];
        if ($session !== null) {
            foreach ($session->messages()->limit(10)->get() as $history) {
                $conversation[] = [
                    'role' => $history->role,
                    'content' => $history->content,
                ];
            }
        }
        $conversation[] = ['role' => 'user', 'content' => $message];

        $systemPrompt = $this->systemPrompt($context);

        try {
            $content = $this->provider->complete($conversation, $systemPrompt, $context);
        } catch (Throwable $e) {
            Log::warning('AI provider failure', ['error' => $e->getMessage()]);

            return [
                'content' => 'Xin lỗi, trợ lý AI tạm thời không khả dụng. Vui lòng thử lại sau hoặc xem danh sách điểm đến tại /destinations.',
                'sources' => [],
                'degraded' => true,
            ];
        }

        return [
            'content' => $content,
            'sources' => $sources,
            'degraded' => false,
        ];
    }

    /**
     * @param  array{destinations: array<int, array<string, mixed>>, articles: array<int, array<string, mixed>>}  $context
     */
    private function systemPrompt(array $context): string
    {
        $data = [
            'destinations' => $context['destinations'],
            'articles' => $context['articles'],
        ];

        return 'Bạn là trợ lý du lịch của Đắk Lắk Travel. '
            .'Chỉ trả lời dựa trên dữ liệu được cung cấp dưới đây (JSON). '
            .'Nếu dữ liệu không có thông tin, hãy nói rõ "không có thông tin đã xác minh" và gợi ý người dùng xem /destinations. '
            .'Không bịa đặt giá cả, khoảng cách, thời gian di chuyển hay sự thật không có trong dữ liệu. '
            .'Trình bày ngắn gọn, thân thiện bằng tiếng Việt. '
            .'Dữ liệu: '.json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
