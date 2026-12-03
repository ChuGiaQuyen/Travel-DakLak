<?php

namespace App\Services\Map;

use App\Models\Destination;
use Illuminate\Database\Eloquent\Collection;

/**
 * Builds the flat map-marker payload consumed by the frontend.
 */
class MapService
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function markers(): array
    {
        /** @var Collection<int, Destination> $destinations */
        $destinations = Destination::query()
            ->where('status', 'published')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('id', 'name', 'slug', 'latitude', 'longitude', 'category_id', 'short_description', 'verification_status')
            ->with(['category:id,name,slug,icon', 'images:id,destination_id,image_url'])
            ->get();

        return $destinations->map(fn (Destination $destination) => $this->toPoint($destination))->all();
    }

    /**
     * @return array<string, mixed>
     */
    public function toPoint(Destination $destination): array
    {
        $category = $destination->category;
        $thumbnail = $destination->images->first()?->image_url;

        return [
            'id' => (string) $destination->id,
            'name' => $destination->name,
            'slug' => $destination->slug,
            'latitude' => (float) $destination->latitude,
            'longitude' => (float) $destination->longitude,
            'category_id' => $category ? (string) $category->id : '',
            'category_name' => $category?->name ?? '',
            'category_slug' => $category?->slug ?? '',
            'category_icon' => $category?->icon,
            'short_description' => $destination->short_description,
            'thumbnail' => $thumbnail,
            'verification_status' => $destination->verification_status,
        ];
    }
}
