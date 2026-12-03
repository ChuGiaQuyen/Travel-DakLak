<?php

namespace App\Services\AI;

/**
 * Abstraction over an AI completion backend.
 *
 * Implementations must return plain text and may throw on failure; the caller
 * (ChatService) is responsible for graceful fallback so a provider outage never
 * breaks the surrounding application.
 */
interface AIProviderInterface
{
    /**
     * @param  array<int, array{role: string, content: string}>  $conversation
     * @param  array<string, mixed>  $context  Retrieved, verified data snippets.
     */
    public function complete(array $conversation, string $systemPrompt, array $context = []): string;
}
