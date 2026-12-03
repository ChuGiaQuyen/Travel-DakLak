"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { EmptyState, EmptyStateVariants } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { categoryApi, destinationApi } from "@/lib/api/tourism";
import { Category, Destination } from "@/types/tourism";
import { formatCurrency, truncate, cn } from "@/lib/utils/formatters";
import Link from "next/link";

interface CategoryDestinationsProps {
  category: Category;
}

export function CategoryDestinations({ category }: CategoryDestinationsProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [meta, setMeta] = useState<{ current_page: number; last_page: number; per_page: number; total: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    sort_by: searchParams.get("sort_by") || "created_at",
    sort_order: searchParams.get("sort_order") || "desc",
    page: parseInt(searchParams.get("page") || "1"),
    per_page: 12,
  });

  useEffect(() => {
    const fetchDestinations = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, String(value));
        });
        params.set("category", category.slug);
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
  }, [filters, category.slug]);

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", filters.search);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  if (loading && destinations.length === 0) {
    return <CategoryDestinationsSkeleton />;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block px-3 py-1 text-sm bg-[var(--color-sage)] text-[var(--color-text-primary)] rounded-full">
            {category.name}
          </span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">Điểm đến: {category.name}</h1>
        {category.description && (
          <p className="text-[var(--color-text-secondary)] max-w-2xl">{category.description}</p>
        )}
      </header>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="search"
            placeholder="Tìm kiếm trong danh mục này..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="w-full px-4 py-3 border border-[var(--color-border)] rounded-lg bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filters.sort_by}
            onChange={(e) => updateFilter("sort_by", e.target.value)}
            className="px-4 py-3 border border-[var(--color-border)] rounded-lg bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          >
            <option value="created_at">Mới nhất</option>
            <option value="name">Tên A-Z</option>
            <option value="updated_at">Cập nhật gần nhất</option>
          </select>
          <select
            value={filters.sort_order}
            onChange={(e) => updateFilter("sort_order", e.target.value)}
            className="px-4 py-3 border border-[var(--color-border)] rounded-lg bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
          >
            <option value="desc">Giảm dần</option>
            <option value="asc">Tăng dần</option>
          </select>
        </div>
      </form>

      {destinations.length === 0 ? (
        EmptyStateVariants.noResults
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
          </div>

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
        </>
      )}
    </div>
  );
}

function DestinationCard({ destination }: { destination: Destination }) {
  const thumbnail = destination.images?.[0]?.image_url;

  return (
    <Card variant="default" hoverable cover={
      thumbnail ? (
        <img src={thumbnail} alt={destination.images[0]?.alt_text || destination.name} loading="lazy" />
      ) : null
    }>
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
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
          <Link href={`/destinations/${destination.slug}`}>
            <Button variant="text" size="small">Xem chi tiết</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

function CategoryDestinationsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="animate-pulse">
        <div className="h-8 bg-[var(--color-border)] rounded w-1/2 mb-4" />
        <div className="h-4 bg-[var(--color-border)] rounded w-1/3" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/3] bg-[var(--color-border)] rounded-lg mb-3" />
            <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
            <div className="h-4 bg-[var(--color-border)] rounded w-1/2 mb-3" />
            <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}