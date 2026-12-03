"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Empty, Spin, Tag, Space, Button } from "antd";
import { HeartFilled, CompassOutlined, ClockCircleOutlined, DollarOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { UserLayout } from "@/components/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { favoriteApi, destinationApi, type Destination, type Favorite } from "@/lib/api/tourism";
import { formatCurrency, cn } from "@/lib/utils/formatters";
import Link from "next/link";

export default function FavoritesPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    fetchFavorites();
  }, [isAuthenticated, router]);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await favoriteApi.list();
      setFavorites(response.data?.data || []);
    } catch (error) {
      console.error("Failed to fetch favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (destinationId: string) => {
    setRemoving((prev) => new Set(prev).add(destinationId));
    try {
      await favoriteApi.remove(destinationId);
      setFavorites((prev) => prev.filter((f) => f.destination_id !== destinationId));
    } catch (error) {
      console.error("Failed to remove favorite:", error);
    } finally {
      setRemoving((prev) => {
        const next = new Set(prev);
        next.delete(destinationId);
        return next;
      });
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="py-8">
          <Spin size="large" tip="Đang tải danh sách yêu thích..." />
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="py-8 space-y-8">
        <header>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Địa điểm yêu thích</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">
            {favorites.length} địa điểm đã lưu
          </p>
        </header>

        {favorites.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div className="space-y-4">
                <p>Bạn chưa lưu địa điểm nào</p>
                <Button type="primary" onClick={() => router.push("/destinations")} icon={<ArrowRightOutlined />}>
                  Khám phá điểm đến
                </Button>
              </div>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => (
              <FavoriteCard
                key={favorite.destination_id}
                favorite={favorite}
                onRemove={handleRemove}
                removing={removing.has(favorite.destination_id)}
              />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}

interface FavoriteCardProps {
  favorite: Favorite;
  onRemove: (destinationId: string) => void;
  removing: boolean;
}

function FavoriteCard({ favorite, onRemove, removing }: FavoriteCardProps) {
  const destination = favorite.destination;
  if (!destination) return null;

  const thumbnail = destination.images?.[0]?.image_url;

  return (
    <Card variant="default" hoverable cover={
      thumbnail ? (
        <img src={thumbnail} alt={destination.images[0]?.alt_text || destination.name} loading="lazy" />
      ) : null
    }>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className={`inline-block px-2 py-1 text-xs rounded-full ${
            destination.verification_status === "verified"
              ? "bg-green-100 text-green-700"
              : destination.verification_status === "demo"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-700"
          }`}>
            {destination.verification_status === "verified" && "Đã xác minh"}
            {destination.verification_status === "unverified" && "Chưa xác minh"}
            {destination.verification_status === "demo" && "Dữ liệu demo"}
          </span>
          <Button
            type="text"
            danger
            icon={<HeartFilled />}
            onClick={() => onRemove(destination.id)}
            loading={removing}
            aria-label="Bỏ yêu thích"
          />
        </div>

        <h3 className="text-lg font-semibold text-[var(--color-text-primary)] line-clamp-1">
          <Link href={`/destinations/${destination.slug}`} className="hover:text-[var(--color-primary)] transition-colors">
            {destination.name}
          </Link>
        </h3>

        {destination.short_description && (
          <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">{destination.short_description}</p>
        )}

        <div className="flex flex-wrap gap-3 text-sm text-[var(--color-text-secondary)] pt-2 border-t border-[var(--color-border)]">
          {destination.address && (
            <span className="flex items-center gap-1">
              <CompassOutlined /> {destination.address}
            </span>
          )}
          {destination.estimated_visit_minutes && (
            <span className="flex items-center gap-1">
              <ClockCircleOutlined /> ~{destination.estimated_visit_minutes} phút
            </span>
          )}
          {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
            <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
              <DollarOutlined /> {formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}
            </span>
          )}
        </div>

        <Link href={`/destinations/${destination.slug}`}>
          <Button variant="text" block size="small" icon={<ArrowRightOutlined />}>
            Xem chi tiết
          </Button>
        </Link>
      </div>
    </Card>
  );
}