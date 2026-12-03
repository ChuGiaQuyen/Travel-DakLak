<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Destination;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Destination>
 */
class DestinationFactory extends Factory
{
    protected $model = Destination::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'category_id' => Category::factory(),
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 999999),
            'short_description' => fake()->sentence(12),
            'description' => fake()->paragraphs(3, true),
            'address' => fake()->address(),
            'province_name' => 'Đắk Lắk',
            'latitude' => fake()->latitude(11.5, 13.5),
            'longitude' => fake()->longitude(107.5, 109.5),
            'opening_hours' => null,
            'ticket_price_min' => null,
            'ticket_price_max' => null,
            'estimated_visit_minutes' => null,
            'contact_phone' => null,
            'verification_status' => 'unverified',
            'source_name' => null,
            'source_url' => null,
            'verified_at' => null,
            'status' => 'draft',
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'draft',
        ]);
    }

    public function verified(): static
    {
        return $this->state(fn (array $attributes) => [
            'verification_status' => 'verified',
            'source_name' => 'Nguồn demo',
            'verified_at' => now(),
        ]);
    }

    public function withTicketPrice(int $min, int $max): static
    {
        return $this->state(fn (array $attributes) => [
            'ticket_price_min' => $min,
            'ticket_price_max' => $max,
        ]);
    }
}
