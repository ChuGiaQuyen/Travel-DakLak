"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui";
import { Card, CardGrid } from "@/components/ui/Card";
import { EmptyState, EmptyStateVariants } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";
import { destinationApi, adminCategoryApi, favoriteApi } from "@/lib/api/tourism";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/Toast";
import { Category, Destination, PaginatedResponse } from "@/types/tourism";
import { formatCurrency, truncate, cn } from "@/lib/utils/formatters";
import Link from "next/link";
import { HeartOutlined, HeartFilled } from "@ant-design/icons";

interface DestinationListProps {
  initialData?: PaginatedResponse<Destination>;
  initialCategories?: { data: Category[] };
}

interface DestinationCardProps {
  destination: Destination;
}

function DestinationCard({ destination }: DestinationCardProps) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const thumbnail = destination.images?.[0]?.image_url;
  const category = destination.category;
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  // Check favorite status on mount
  useEffect(() => {
    if (isAuthenticated) {
      favoriteApi.check(destination.id)
        .then((response) => {
          setIsFavorited(response.data?.data || false);
        })
        .catch(() => {
          // Ignore errors, default to false
        });
    }
  }, [isAuthenticated, destination.id]);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      showToast({ type: "warning", message: "Vui lòng đăng nhập để lưu địa điểm yêu thích" });
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorited) {
        await favoriteApi.remove(destination.id);
        showToast({ type: "success", message: "Đã bỏ yêu thích" });
      } else {
        await favoriteApi.add(destination.id);
        showToast({ type: "success", message: "Đã thêm vào yêu thích" });
      }
      setIsFavorited(!isFavorited);
    } catch (error) {
      showToast({ type: "error", message: "Có lỗi xảy ra, vui lòng thử lại" });
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <Card variant="default" hoverable cover={
      thumbnail ? (
        <Image
          fill
          src={thumbnail}
          alt={destination.images[0]?.alt_text || destination.name}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      ) : null
    }>
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          {category && (
            <span className="inline-block px-2 py-1 text-xs bg-[var(--color-sage)] text-[var(--color-text-primary)] rounded-full">
              {category.name}
            </span>
          )}
          <span className={`inline-block px-2 py-1 text-xs rounded-full ${
            destination.verification_status === "verified"
              ? "bg-green-100 text-green-700"
              : destination.verification_status === "unverified"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-700"
          }`}>
            {destination.verification_status === "verified" && "Đã xác minh"}
            {destination.verification_status === "unverified" && "Chưa xác minh"}
            {destination.verification_status === "demo" && "Dữ liệu demo"}
          </span>
        </div>
        <h3 className="text-lg font-semibold text-[var(--color-text-primary)] line-clamp-1">
          <Link href={`/destinations/${destination.slug}`} className="hover:text-[var(--color-primary)] transition-colors">
            {destination.name}
          </Link>
        </h3>
        {destination.short_description && (
          <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">{truncate(destination.short_description, 100)}</p>
        )}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
          {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
            <span className="text-sm font-medium text-[var(--color-primary)]">
              {formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}
            </span>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={handleFavorite}
              disabled={favLoading}
              className={cn(
                "p-2 rounded-lg transition-colors",
                isFavorited
                  ? "bg-[var(--color-error)]/10 text-[var(--color-error)]"
                  : "bg-[var(--color-cream)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]"
              )}
              aria-label={isFavorited ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            >
              {isFavorited ? <HeartFilled /> : <HeartOutlined />}
            </button>
            <Link href={`/destinations/${destination.slug}`}>
              <Button variant="text" size="small">Xem chi tiết</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function DestinationList({ initialData, initialCategories }: DestinationListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [destinations, setDestinations] = useState(initialData?.data || []);
  const [categories, setCategories] = useState(initialCategories?.data || []);
  const [meta, setMeta] = useState(initialData?.meta);
  const [loading, setLoading] = useState(!initialData);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category_id: searchParams.get("category_id") || "",
    sort_by: searchParams.get("sort_by") || "created_at",
    sort_order: searchParams.get("sort_order") || "desc",
    page: parseInt(searchParams.get("page") || "1"),
    per_page: 12,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await adminCategoryApi.list({ is_active: true, per_page: 50 });
        setCategories(response.data?.data || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchDestinations = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, String(value));
        });
        params.set("status", "published");

        const response = await destinationApi.list(Object.fromEntries(params));
        setDestinations(response.data?.data || []);
        setMeta(response.data?.meta);
      } catch (error) {
        console.error("Failed to fetch destinations:", error);
        setDestinations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [filters]);

  const updateFilter = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);

    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (value: string) => {
    updateFilter("search", value);
  };

  const handleCategoryChange = (value: string) => {
    updateFilter("category_id", value);
  };

  const handleSortChange = (sortBy: string) => {
    const newSortOrder = filters.sort_by === sortBy && filters.sort_order === "desc" ? "asc" : "desc";
    setFilters((prev) => ({ ...prev, sort_by: sortBy, sort_order: newSortOrder, page: 1 }));
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort_by", sortBy);
    params.set("sort_order", newSortOrder);
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  if (loading) {
    return (
      <CardGrid columns={3} gap="medium">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </CardGrid>
    );
  }

  if (destinations.length === 0) {
    return (
      <EmptyState
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>}
        title="Không tìm thấy kết quả"
        description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc để tìm kết quả phù hợp."
        action={<Button variant="text" onClick={() => setFilters({ ...filters, search: "", category_id: "" })}>Xóa bộ lọc</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Input
            placeholder="Tìm kiếm điểm đến..."
            value={filters.search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full sm:w-64"
            leftIcon={<span>🔍</span>}
          />
          <select
            value={filters.category_id}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--color-text-secondary)]">Sắp xếp:</span>
          <select
            value={filters.sort_by}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            <option value="created_at">Mới nhất</option>
            <option value="name">Tên A-Z</option>
            <option value="updated_at">Cập nhật gần nhất</option>
          </select>
          {filters.sort_by && filters.sort_order && (
            <Button
              variant="text"
              size="small"
              onClick={() => handleSortChange(filters.sort_by)}
              className="ml-2"
            >
              {filters.sort_order === "desc" ? "⬇️" : "⬆️"}
            </Button>
          )}
        </div>
      </div>

      <CardGrid columns={3} gap="medium">
        {destinations.map((destination) => (
          <DestinationCard key={destination.id} destination={destination} />
        ))}
      </CardGrid>

      {meta && meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="small"
            onClick={() => handlePageChange(meta.current_page - 1)}
            disabled={meta.current_page <= 1}
          >
            Trước
          </Button>
          {Array.from({ length: Math.min(meta.last_page, 5) }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={page === meta.current_page ? "primary" : "outline"}
              size="small"
              onClick={() => handlePageChange(page)}
            >
              {page}
            </Button>
          ))}
          {meta.last_page > 5 && meta.current_page < meta.last_page - 4 && (
            <span className="flex items-center px-3 text-[var(--color-text-secondary)]">...</span>
          )}
          {meta.last_page > 5 && (
            <Button
              variant="outline"
              size="small"
              onClick={() => handlePageChange(meta.last_page)}
            >
              {meta.last_page}
            </Button>
          )}
          <Button
            variant="outline"
            size="small"
            onClick={() => handlePageChange(meta.current_page + 1)}
            disabled={meta.current_page >= meta.last_page}
          >
            Sau
          </Button>
        </div>
      )}
    </div>
  );
}