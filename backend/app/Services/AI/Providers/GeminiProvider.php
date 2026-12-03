<?php

namespace App\Services\AI\Providers;

use App\Services\AI\AIProviderInterface;
use Illuminate\Support\Facades\Http;

/**
 * Google Gemini provider. The API key lives only on the backend (config),
 * never in the browser.
 */
class GeminiProvider implements AIProviderInterface
{
    public function __construct(
        private readonly ?string $key = null,
        private readonly ?string $model = null,
        private readonly int $timeout = 30,
    ) {}

    public function complete(array $conversation, string $systemPrompt, array $context = []): string
    {
        $key = $this->key ?? config('services.ai.gemini.key');
        $model = $this->model ?? config('services.ai.gemini.model', 'gemini-1.5-flash');

        if (empty($key)) {
            throw new \RuntimeException('Gemini API key is not configured.');
        }

        $contents = [];
        foreach ($conversation as $message) {
            $role = $message['role'] === 'assistant' ? 'model' : 'user';
            $contents[] = [
                'role' => $role,
                'parts' => [['text' => $message['content']]],
            ];
        }

        $response = Http::timeout($this->timeout)
            ->retry(2, 500, throw: false)
            ->post("https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent", [
                'system_instruction' => [
                    'parts' => [['text' => $systemPrompt]],
                ],
                'contents' => $contents,
            ], [
                'x-goog-api-key' => $key,
            ]);

        if (! $response->successful()) {
            throw new \RuntimeException('Gemini request failed: '.$response->status());
        }

        $text = $response->json('candidates.0.content.parts.0.text');

        if (empty($text)) {
            throw new \RuntimeException('Gemini returned an empty response.');
        }

        return $text;
    }
}
