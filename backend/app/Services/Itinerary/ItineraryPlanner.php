<?php

namespace App\Services\Itinerary;

use App\Models\Destination;
use Illuminate\Support\Str;

/**
 * Deterministic itinerary planner.
 *
 * Builds a structured, DB-grounded plan from user constraints. It never invents
 * travel distance/duration (left null unless a routing provider is configured)
 * and never treats unknown costs as zero (unknown items keep a null cost and are
 * counted separately).
 */
class ItineraryPlanner
{
    private const PACE_ITEMS = [
        'relaxed' => 2,
        'balanced' => 3,
        'packed' => 4,
    ];

    /** Map frontend interest keys to category slugs. */
    private const INTEREST_SLUGS = [
        'nature' => ['thien-nhien', 'nature'],
        'culture' => ['van-hoa', 'culture', 'lich-su'],
        'food' => ['am-thuc', 'food'],
        'coffee' => ['ca-phe', 'coffee'],
        'relaxation' => ['nghi-duong', 'relaxation'],
        'adventure' => ['phieu-luu', 'adventure', 'trekking'],
    ];

    /**
     * @param  array<string, mixed>  $input
     * @return array{days: array<int, array<string, mixed>>, estimated_total: int, costs_unknown_count: int, warnings: array<int, string>, data_sources: array<string, mixed>}
     */
    public function plan(array $input, int $variation = 0): array
    {
        $startDate = \DateTime::createFromFormat('Y-m-d', $input['start_date']);
        $endDate = \DateTime::createFromFormat('Y-m-d', $input['end_date']);
        $days = (int) $startDate->diff($endDate)->days + 1;
        $people = max(1, (int) ($input['people_count'] ?? 1));
        $budget = isset($input['budget']) ? (int) $input['budget'] : null;
        $preferences = $input['preferences'] ?? [];
        $pace = $preferences['pace'] ?? 'balanced';
        $interests = $preferences['interests'] ?? [];
        $required = $this->asList($preferences['required_destinations'] ?? ($input['required_destinations'] ?? []));
        $excluded = $this->asList($preferences['excluded_destinations'] ?? ($input['excluded_destinations'] ?? []));

        $perPersonPerDay = ($budget !== null && $budget > 0) ? ($budget / $days / $people) : null;

        $pool = Destination::query()
            ->where('status', 'published')
            ->with('category:id,name,slug')
            ->get();

        $candidates = $pool
            ->reject(fn (Destination $d) => $this->matchesAny($d, $excluded))
            ->map(fn (Destination $d) => [
                'destination' => $d,
                'score' => $this->score($d, $interests, $perPersonPerDay),
            ])
            ->sortBy([
                fn ($a) => -$a['score'],
                fn ($a) => $a['destination']->name,
            ])
            ->values()
            ->all();

        // Required destinations first (in the order provided), then scored rest.
        $ordered = [];
        foreach ($required as $requiredName) {
            $match = $pool->first(fn (Destination $d) => Str::ascii(Str::lower($d->name)) === Str::ascii(Str::lower($requiredName))
                || Str::contains(Str::ascii(Str::lower($d->name)), Str::ascii(Str::lower($requiredName))));
            if ($match && ! $this->matchesAny($match, $excluded)) {
                $ordered[] = ['destination' => $match, 'score' => 999];
            }
        }
        foreach ($candidates as $candidate) {
            if (! in_array($candidate['destination']->id, array_map(fn ($o) => $o['destination']->id, $ordered), true)) {
                $ordered[] = $candidate;
            }
        }

        // Rotate by variation so "regenerate" can produce a different plan.
        if ($variation > 0 && count($ordered) > 0) {
            $offset = $variation % count($ordered);
            $ordered = array_merge(array_slice($ordered, $offset), array_slice($ordered, 0, $offset));
        }

        $itemsPerDay = self::PACE_ITEMS[$pace] ?? 3;

        $dayPlans = [];
        $cursor = 0;
        $total = 0;
        $unknown = 0;

        for ($dayNumber = 1; $dayNumber <= $days; $dayNumber++) {
            $date = (clone $startDate)->modify('+'.($dayNumber - 1).' days')->format('Y-m-d');
            $items = [];

            for ($slot = 0; $slot < $itemsPerDay; $slot++) {
                if ($cursor >= count($ordered)) {
                    break;
                }
                $entry = $ordered[$cursor++];
                $destination = $entry['destination'];

                $cost = $destination->ticket_price_min !== null
                    ? (int) $destination->ticket_price_min * $people
                    : null;
                $costType = $cost !== null ? 'known' : 'unknown';

                if ($cost !== null) {
                    $total += $cost;
                } else {
                    $unknown++;
                }

                $startHour = 8 + $slot * 2;
                $items[] = [
                    'destination_id' => $destination->id,
                    'title' => $destination->name,
                    'description' => $destination->short_description,
                    'start_time' => sprintf('%02d:00', $startHour),
                    'end_time' => sprintf('%02d:00', $startHour + 2),
                    'estimated_cost' => $cost,
                    'cost_type' => $costType,
                    'sort_order' => $slot,
                    'travel_distance' => null,
                    'travel_duration_minutes' => null,
                ];
            }

            $dayPlans[] = [
                'day_number' => $dayNumber,
                'date' => $date,
                'notes' => null,
                'items' => $items,
            ];
        }

        $warnings = [];
        if ($unknown > 0) {
            $warnings[] = 'Một số điểm đến chưa có giá vé xác minh; các chi phí này không được tính vào tổng và không được coi là 0.';
        }
        if ($perPersonPerDay === null) {
            $warnings[] = 'Chưa cung cấp ngân sách; tổng chi phí chỉ phản ánh các khoản đã biết.';
        }
        if (empty(config('services.routing.provider'))) {
            $warnings[] = 'Không có nguồn routing nên không hiển thị khoảng cách/thời gian di chuyển.';
        }

        return [
            'days' => $dayPlans,
            'estimated_total' => $total,
            'costs_unknown_count' => $unknown,
            'warnings' => $warnings,
            'data_sources' => [
                'destinations' => count($ordered),
                'pricing' => 'ticket_price_min từ cơ sở dữ liệu (known) hoặc chưa xác minh (unknown)',
                'routing' => config('services.routing.provider') ? 'available' : 'none',
            ],
        ];
    }

    /**
     * @param  array<int, string>  $interests
     */
    private function score(Destination $destination, array $interests, ?float $perPersonPerDay): int
    {
        $score = 0;
        $categorySlug = Str::ascii(Str::lower((string) $destination->category?->slug));

        foreach ($interests as $interest) {
            foreach (self::INTEREST_SLUGS[$interest] ?? [] as $slug) {
                if ($categorySlug === $slug) {
                    $score += 2;
                }
            }
        }

        if ($perPersonPerDay !== null && $destination->ticket_price_min !== null) {
            $score += $destination->ticket_price_min <= $perPersonPerDay ? 1 : -1;
        }

        if ($destination->verification_status === 'verified') {
            $score += 1;
        }

        return $score;
    }

    /**
     * @param  array<int, string>  $needles
     */
    private function matchesAny(Destination $destination, array $needles): bool
    {
        if ($needles === []) {
            return false;
        }

        $name = Str::ascii(Str::lower($destination->name));

        foreach ($needles as $needle) {
            if (Str::contains($name, Str::ascii(Str::lower($needle)))) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array<int, string>
     */
    private function asList(mixed $value): array
    {
        if (empty($value)) {
            return [];
        }

        $parts = is_array($value) ? $value : explode(',', (string) $value);

        return array_values(array_filter(array_map(fn ($v) => trim((string) $v), $parts), fn ($v) => $v !== ''));
    }
}
