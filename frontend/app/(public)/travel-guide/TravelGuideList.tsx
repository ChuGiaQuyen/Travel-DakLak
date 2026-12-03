"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { EmptyState, EmptyStateVariants } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { articleApi } from "@/lib/api/tourism";
import { Article } from "@/types/tourism";
import { formatDate, truncate, cn } from "@/lib/utils/formatters";
import Link from "next/link";

interface TravelGuideListProps {
  initialData?: {
    data: Article[];
    meta: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
}

export function TravelGuideList({ initialData }: TravelGuideListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [articles, setArticles] = useState(initialData?.data || []);
  const [meta, setMeta] = useState(initialData?.meta);
  const [loading, setLoading] = useState(!initialData);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category_id: searchParams.get("category_id") || "",
    tag: searchParams.get("tag") || "",
    sort_by: searchParams.get("sort_by") || "published_at",
    sort_order: searchParams.get("sort_order") || "desc",
    page: parseInt(searchParams.get("page") || "1"),
    per_page: 9,
  });

  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, String(value));
        });
        params.set("status", "published");

        const response = await articleApi.list(Object.fromEntries(params));
        setArticles(response.data?.data || []);
        setMeta(response.data?.meta);
      } catch (error) {
        console.error("Failed to fetch articles:", error);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", filters.search);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  if (loading && articles.length === 0) {
    return <TravelGuideListSkeleton />;
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="search"
            placeholder="Tìm kiếm bài viết..."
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
            <option value="published_at">Mới nhất</option>
            <option value="view_count">Xem nhiều nhất</option>
            <option value="title">Tên A-Z</option>
          </select>
        </div>
      </form>

      {articles.length === 0 ? (
        EmptyStateVariants.noResults
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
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

function ArticleCard({ article }: { article: Article }) {
  const thumbnail = article.thumbnail_url;
  const authorName = article.author?.name || "Tác giả không xác định";

  return (
    <Card variant="default" hoverable cover={
      thumbnail ? (
        <img src={thumbnail} alt={article.title} loading="lazy" />
      ) : null
    }>
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
          <time dateTime={article.published_at || article.created_at}>
            {formatDate(article.published_at || article.created_at, { day: "2-digit", month: "2-digit", year: "numeric" })}
          </time>
          <span>·</span>
          <span>{article.read_time_minutes || 5} min đọc</span>
        </div>
        <h3 className="text-lg font-semibold text-[var(--color-text-primary)] line-clamp-2">
          <Link href={`/travel-guide/${article.slug}`} className="hover:text-[var(--color-primary)] transition-colors">
            {article.title}
          </Link>
        </h3>
        {article.excerpt && (
          <p className="text-sm text-[var(--color-text-secondary)] line-clamp-3">{truncate(article.excerpt, 120)}</p>
        )}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
          <span className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1">
            {authorName}
          </span>
          <Link href={`/travel-guide/${article.slug}`}>
            <Button variant="text" size="small">Đọc tiếp</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

function TravelGuideListSkeleton() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[16/9] bg-[var(--color-border)] rounded-lg mb-3" />
          <div className="h-4 bg-[var(--color-border)] rounded w-1/4 mb-2" />
          <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
          <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
          <div className="h-4 bg-[var(--color-border)] rounded w-full mb-3" />
          <div className="h-4 bg-[var(--color-border)] rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}