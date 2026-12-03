<?php

namespace App\Services\AI;

use App\Models\Article;
use App\Models\Destination;
use Illuminate\Support\Str;

/**
 * Retrieves verified website data relevant to a user message.
 *
 * Only returns compact snippets (name, category, short description, verification
 * status, public URL) so the AI can ground answers in real data instead of
 * inventing facts.
 */
class DestinationRetriever
{
    /** Vietnamese/English stopwords that carry no retrieval signal. */
    private const STOPWORDS = [
        'cho', 'toi', 'minh', 'ban', 'bạn', 'tôi', 'mình', 'va', 'và', 'la', 'là', 'co', 'có',
        'gi', 'gì', 'nao', 'nào', 'sao', 'thế', 'the', 'nhe', 'nhé', 'voi', 'với', 'den', 'đến',
        'di', 'đi', 'lam', 'làm', 'the', 'a', 'an', 'and', 'or', 'is', 'the', 'to', 'of', 'in',
        'for', 'what', 'where', 'how', 'about', 'with', 'du', 'lich', 'dulich', 'travel',
    ];

    /**
     * @return array{destinations: array<int, array<string, mixed>>, articles: array<int, array<string, mixed>>}
     */
    public function retrieve(string $message): array
    {
        $keywords = $this->keywords($message);

        $destinations = $keywords === []
            ? collect()
            : Destination::query()
                ->where('status', 'published')
                ->with('category:id,name,slug')
                ->where(function ($q) use ($keywords) {
                    foreach ($keywords as $keyword) {
                        $q->orWhere('name', 'like', "%{$keyword}%")
                            ->orWhere('short_description', 'like', "%{$keyword}%")
                            ->orWhere('description', 'like', "%{$keyword}%");
                    }
                })
                ->limit(5)
                ->get();

        $articles = $keywords === []
            ? collect()
            : Article::query()
                ->where('status', 'published')
                ->whereNotNull('published_at')
                ->where('published_at', '<=', now())
                ->where(function ($q) use ($keywords) {
                    foreach ($keywords as $keyword) {
                        $q->orWhere('title', 'like', "%{$keyword}%")
                            ->orWhere('content', 'like', "%{$keyword}%");
                    }
                })
                ->limit(3)
                ->get();

        return [
            'destinations' => $destinations->map(fn (Destination $d) => [
                'name' => $d->name,
                'slug' => $d->slug,
                'category' => $d->category?->name,
                'short_description' => $d->short_description,
                'verification_status' => $d->verification_status,
                'url' => "/destinations/{$d->slug}",
            ])->all(),
            'articles' => $articles->map(fn (Article $a) => [
                'title' => $a->title,
                'slug' => $a->slug,
                'url' => "/travel-guide/{$a->slug}",
            ])->all(),
        ];
    }

    /**
     * @return array<int, string>
     */
    private function keywords(string $message): array
    {
        $normalized = Str::ascii(Str::lower($message));

        $tokens = preg_split('/[^a-z0-9]+/', $normalized) ?: [];

        $keywords = [];
        foreach ($tokens as $token) {
            if (strlen($token) < 2 || in_array($token, self::STOPWORDS, true)) {
                continue;
            }
            $keywords[] = $token;
        }

        return array_values(array_unique($keywords));
    }
}
