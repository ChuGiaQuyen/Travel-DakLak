"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button, Empty, Space } from "antd";
import { CompassOutlined, ReloadOutlined } from "@ant-design/icons";
import { destinationApi } from "@/lib/api/tourism";
import type { DestinationMapPoint } from "@/types/tourism";

export type { DestinationMapPoint };

interface MapComponentProps {
  initialMarkers?: DestinationMapPoint[];
  initialCategories?: { id: string; name: string; icon: string | null }[];
}

const defaultCenter: [number, number] = [12.6675, 108.0333];
const defaultZoom = 9;

const defaultTile = {
  tile_url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  max_zoom: 19,
};

const categoryColors: Record<string, string> = {
  nature: "#287A50",
  culture: "#173F35",
  food: "#D6A66A",
  coffee: "#A8B88A",
  adventure: "#C0392B",
  relaxation: "#173F35",
};

function colorFor(point: DestinationMapPoint): string {
  return categoryColors[point.category_slug] || categoryColors[point.category_id] || "#173F35";
}

function buildIcon(point: DestinationMapPoint): L.DivIcon {
  const color = colorFor(point);
  const glyph = point.category_icon || "📍";
  return L.divIcon({
    className: "map-marker-icon",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};box-shadow:0 1px 4px rgba(0,0,0,.35);color:#fff;font-size:14px;line-height:1;"><span style="transform:rotate(45deg);">${glyph}</span></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

function MapViewportTracker({
  onViewportChange,
}: {
  onViewportChange: (e: { center: [number, number]; zoom: number }) => void;
}) {
  useMapEvents({
    moveend: (e) => {
      const map = e.target;
      const center = map.getCenter();
      onViewportChange({ center: [center.lat, center.lng], zoom: map.getZoom() });
    },
  });
  return null;
}

function MapReady({ onReady }: { onReady: (map: L.Map) => void }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
}

function CategoryFilter({
  categories,
  selectedCategories,
  onChange,
}: {
  categories: { id: string; name: string; icon: string | null }[];
  selectedCategories: string[];
  onChange: (categories: string[]) => void;
}) {
  return (
    <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-4 max-w-xs w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
          <CompassOutlined /> Lọc danh mục
        </h3>
        <Button type="text" size="small" onClick={() => onChange([])}>
          Bỏ tất cả
        </Button>
      </div>
      <Space direction="vertical" style={{ width: "100%" }} size={2}>
        {categories.map((cat) => (
          <label key={cat.id} className="flex items-center gap-2 cursor-pointer w-full">
            <input
              type="checkbox"
              checked={selectedCategories.includes(cat.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  onChange([...selectedCategories, cat.id]);
                } else {
                  onChange(selectedCategories.filter((id) => id !== cat.id));
                }
              }}
              className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
            />
            <span className="text-sm text-[var(--color-text-primary)]">
              {cat.icon ? `${cat.icon} ` : ""}
              {cat.name}
            </span>
          </label>
        ))}
      </Space>
    </div>
  );
}

function MarkerPopup({ point }: { point: DestinationMapPoint }) {
  return (
    <div className="min-w-[200px] p-2">
      <div className="flex items-start gap-2">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: colorFor(point) }}
        >
          {point.category_icon || "📍"}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-[var(--color-text-primary)] truncate">{point.name}</h4>
          <p className="text-xs text-[var(--color-text-secondary)]">{point.category_name}</p>
          {point.short_description && (
            <p className="text-xs text-[var(--color-text-secondary)] mt-1 line-clamp-2">
              {point.short_description}
            </p>
          )}
        </div>
      </div>
      <a
        href={`/destinations/${point.slug}`}
        className="block mt-2 text-sm text-[var(--color-primary)] hover:underline"
      >
        Xem chi tiết →
      </a>
    </div>
  );
}

export function MapComponent({ initialMarkers = [], initialCategories = [] }: MapComponentProps) {
  const [markers, setMarkers] = useState<DestinationMapPoint[]>(initialMarkers);
  const [categories] = useState(initialCategories);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tile, setTile] = useState(defaultTile);
  const [viewport, setViewport] = useState<{ center: [number, number]; zoom: number }>({
    center: defaultCenter,
    zoom: defaultZoom,
  });

  const mapRef = useRef<L.Map | null>(null);
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  useEffect(() => {
    let active = true;
    destinationApi
      .getMapConfig()
      .then((res) => {
        if (active && res.data?.data) {
          setTile({ ...defaultTile, ...res.data.data });
        }
      })
      .catch(() => {
        /* fall back to default OSM tile */
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchMarkers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await destinationApi.getMapPoints({
        category_id: selectedCategories.join(","),
      });
      setMarkers(response.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch map markers:", err);
      setError("Không tải được dữ liệu bản đồ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategories]);

  const handleViewportChange = (e: { center: [number, number]; zoom: number }) => {
    setViewport({ center: e.center, zoom: e.zoom });
  };

  const filteredMarkers = useMemo(() => {
    if (selectedCategories.length === 0) return markers;
    return markers.filter((marker) => selectedCategories.includes(marker.category_id));
  }, [markers, selectedCategories]);

  const focusMarker = (point: DestinationMapPoint) => {
    const map = mapRef.current;
    if (map) {
      map.flyTo([point.latitude, point.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 });
    }
    markerRefs.current[point.id]?.openPopup();
  };

  return (
    <div className="relative h-full w-full">
      <MapContainer center={viewport.center} zoom={viewport.zoom} className="h-full w-full" scrollWheelZoom>
        <TileLayer attribution={tile.attribution} url={tile.tile_url} maxZoom={tile.max_zoom} />
        <MapViewportTracker onViewportChange={handleViewportChange} />
        <MapReady onReady={(map) => (mapRef.current = map)} />
        {filteredMarkers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.latitude, marker.longitude]}
            icon={buildIcon(marker)}
            ref={(ref) => {
              markerRefs.current[marker.id] = ref;
            }}
          >
            <Popup>
              <MarkerPopup point={marker} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <CategoryFilter
        categories={categories}
        selectedCategories={selectedCategories}
        onChange={setSelectedCategories}
      />

      {/* Synced side list */}
      <div className="absolute top-4 right-4 z-10 hidden md:flex flex-col bg-white/95 backdrop-blur-sm rounded-xl shadow-lg w-72 max-h-[calc(100%-8rem)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between">
          <span className="font-semibold text-[var(--color-text-primary)]">Điểm đến</span>
          <span className="text-xs text-[var(--color-text-secondary)]">{filteredMarkers.length}</span>
        </div>
        <div className="overflow-y-auto">
          {filteredMarkers.length === 0 ? (
            <div className="p-6">
              <Empty description="Không có điểm đến" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            filteredMarkers.map((point) => (
              <button
                key={point.id}
                type="button"
                onClick={() => focusMarker(point)}
                className="w-full text-left px-4 py-2 hover:bg-[var(--color-sage)]/40 transition-colors border-b border-[var(--color-border)]/50"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colorFor(point) }}
                  />
                  <span className="text-sm text-[var(--color-text-primary)] truncate">{point.name}</span>
                </div>
                <span className="text-xs text-[var(--color-text-secondary)] ml-4">{point.category_name}</span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4 z-10 flex justify-center gap-2 pointer-events-none">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-4 max-w-2xl w-full mx-4 pointer-events-auto">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-[var(--color-sage)] rounded-lg">
              <p className="text-2xl font-bold text-[var(--color-text-primary)]">{markers.length}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">Điểm đến</p>
            </div>
            <div className="p-3 bg-[var(--color-terracotta)]/10 rounded-lg">
              <p className="text-2xl font-bold text-[var(--color-terracotta)]">{categories.length}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">Danh mục</p>
            </div>
            <div className="p-3 bg-[var(--color-primary)]/10 rounded-lg">
              <p className="text-2xl font-bold text-[var(--color-primary)]">{filteredMarkers.length}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">Đang hiển thị</p>
            </div>
          </div>
        </div>
      </div>

      {(loading || error) && (
        <div className="absolute top-4 right-4 z-20 md:right-[19rem]">
          {loading ? (
            <Button icon={<ReloadOutlined spin />} />
          ) : (
            <Button danger onClick={fetchMarkers}>
              Tải lại
            </Button>
          )}
        </div>
      )}

      {error && (
        <div className="absolute top-16 right-4 z-20 md:right-[19rem] bg-white/95 backdrop-blur-sm rounded-lg shadow px-3 py-2 text-xs text-[var(--color-terracotta)] max-w-xs">
          {error}
        </div>
      )}
    </div>
  );
}