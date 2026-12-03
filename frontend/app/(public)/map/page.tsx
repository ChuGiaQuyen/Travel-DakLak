"use client";

import dynamic from "next/dynamic";

export default function MapPage() {
  return (
    <div className="h-[calc(100vh-64px)]">
      <div className="h-full" id="map-container">
        <MapComponentWrapper />
      </div>
    </div>
  );
}

const MapComponentWrapper = dynamic(
  () => import("./MapComponentWrapper").then((mod) => mod.MapComponentWrapper),
  { ssr: false, loading: () => (
    <div className="h-full flex items-center justify-center bg-[var(--color-cream)]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent mx-auto mb-4" />
        <p className="text-[var(--color-text-secondary)]">Đang tải bản đồ...</p>
      </div>
    </div>
  ) }
);