<?php

namespace App\Services\AI\Providers;

use App\Services\AI\AIProviderInterface;

/**
 * Mock provider for local development when no external AI key is configured.
 *
 * Produces answers strictly from the retrieved website data passed in $context.
 * It never invents facts: when no data is available it says so explicitly.
 */
class MockProvider implements AIProviderInterface
{
    public function complete(array $conversation, string $systemPrompt, array $context = []): string
    {
        $destinations = $context['destinations'] ?? [];
        $articles = $context['articles'] ?? [];

        if ($destinations === [] && $articles === []) {
            return 'Tôi không tìm thấy thông tin đã xác minh về nội dung này trong dữ liệu của website. '
                .'Bạn có thể xem danh sách điểm đến tại /destinations hoặc liên hệ ban quản trị để được hỗ trợ thêm.';
        }

        $lines = ['Dựa trên dữ liệu có trên website, tôi tìm thấy:'];

        foreach ($destinations as $destination) {
            $status = $this->statusLabel($destination['verification_status'] ?? null);
            $category = $destination['category'] ? " ({$destination['category']})" : '';
            $line = "- {$destination['name']}{$category}: ".($destination['short_description'] ?? 'Chưa có mô tả.');
            $line .= " [Trạng thái dữ liệu: {$status}]";
            $lines[] = $line;
        }

        foreach ($articles as $article) {
            $lines[] = "- Bài viết: {$article['title']} ({$article['url']})";
        }

        return implode("\n", $lines);
    }

    private function statusLabel(?string $status): string
    {
        return match ($status) {
            'verified' => 'đã xác minh',
            'demo' => 'dữ liệu demo',
            default => 'chưa xác minh',
        };
    }
}
