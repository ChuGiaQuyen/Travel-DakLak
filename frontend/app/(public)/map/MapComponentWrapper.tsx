"use client";

import { useEffect, useState } from "react";
import { MapComponent, type DestinationMapPoint } from "./MapComponent";
import { destinationApi } from "@/lib/api/tourism";

export function MapComponentWrapper() {
  const [initialData, setInitialData] = useState<{ markers: DestinationMapPoint[]; categories: { id: string; name: string; icon: string | null }[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const markersRes = await destinationApi.getMapPoints();

        // Extract unique categories from markers
        const uniqueCategories = Array.from(
          new Map(markersRes.data?.data?.map((m: DestinationMapPoint) => [m.category_id, {
            id: m.category_id,
            name: m.category_name,
            icon: m.category_icon,
          }])).values()
        );

        setInitialData({ markers: markersRes.data?.data || [], categories: uniqueCategories });
      } catch (error) {
        console.error("Failed to fetch initial map data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-[var(--color-cream)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent mx-auto mb-4" />
          <p className="text-[var(--color-text-secondary)]">Đang tải bản đồ...</p>
        </div>
      </div>
    );
  }

  return <MapComponent initialMarkers={initialData?.markers || []} initialCategories={initialData?.categories || []} />;
}