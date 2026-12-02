"use client";

import { useState, useEffect, useCallback } from "react";
import { PublicLayout } from "@/components/layout";
import { Card, Input, Empty, Pagination, Tag, Breadcrumb } from "antd";
import { SearchOutlined, CalendarOutlined, UserOutlined } from "@ant-design/icons";
import Link from "next/link";
import Image from "next/image";
import { tourismApi, type Article, type ArticleListParams } from "@/lib/api/tourism";

interface ArticleCardProps {
  article: Article;
}

function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Card
      hoverable
      className="h-full transition-shadow hover:shadow-lg flex flex-col"
      cover={article.cover_image ? (
        <Image
          src={article.cover_image}
          alt={article.title}
          fill
          className="h-48 w-full object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      ) : (
        <div className="h-48 w-full flex items-center justify-center bg-[var(--color-cream)] text-[var(--color-text-tertiary)]">
          <span>📖</span>
        </div>
      )}
    >
      <div className="flex-1 flex flex-col p-4">
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
          {article.author && (
            <span className="flex items-center gap-1">
              <UserOutlined />
              {article.author.name}
            </span>
          )}
          {article.published_at && (
            <span className="flex items-center gap-1">
              <CalendarOutlined />
              {new Date(article.published_at).toLocaleDateString("vi-VN")}
            </span>
          )}
          <Tag color={article.status === "published" ? "success" : article.status === "draft" ? "default" : "warning"}>
            {article.status === "published" ? "Đã xuất bản" : article.status === "draft" ? "Nháp" : "Lưu trữ"}
          </Tag>
        </div>
        <Link href={`/travel-guide/${article.slug}`}>
          <h3 className="font-semibold text-[var(--color-text-primary)] line-clamp-2 mb-2 hover:text-[var(--color-primary)] transition-colors">
            {article.title}
          </h3>
        </Link>
        <p className="text-[var(--color-text-secondary)] line-clamp-3 flex-1 mb-4">{article.excerpt}</p>
        <Link
          href={`/travel-guide/${article.slug}`}
          className="text-sm text-[var(--color-primary)] hover:underline mt-auto"
        >
          Đọc tiếp <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Card>
  );
}

export default function TravelGuidePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState<ArticleListParams>({
    page: 1,
    per_page: 10,
    search: "",
  });

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params: ArticleListParams = {
        page: pagination.current,
        per_page: pagination.pageSize,
        ...filters,
      };
      Object.keys(params).forEach((key) => {
        if (params[key as keyof ArticleListParams] === "" || params[key as keyof ArticleListParams] === undefined) {
          delete params[key as keyof ArticleListParams];
        }
      });
      const res = await tourismApi.getArticles(params);
      setArticles(res.data.data);
      setPagination((prev) => ({
        ...prev,
        total: res.data.meta.total,
      }));
    } catch {
      console.error("Failed to fetch articles");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, filters]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArticles();
  }, [fetchArticles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleFilterChange = (key: keyof ArticleListParams, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  return (
    <PublicLayout>
      <div className="container py-8">
        <Breadcrumb className="mb-6" separator="/">
          <Breadcrumb.Item href="/">Trang chủ</Breadcrumb.Item>
          <Breadcrumb.Item>Cẩm nang du lịch</Breadcrumb.Item>
        </Breadcrumb>

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Cẩm nang du lịch Đắk Lắk</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Khám phá kinh nghiệm, mẹo và hướng dẫn du lịch hữu ích</p>
        </div>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2 max-w-md">
            <Input
              placeholder="Tìm kiếm bài viết..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="flex-1"
              allowClear
              prefix={<SearchOutlined />}
            />
          </div>
        </form>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} loading className="h-full" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Không tìm thấy bài viết nào phù hợp"
            imageStyle={{ height: 120 }}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              {articles.map((article) => (
                <Card key={article.id} hoverable className="h-full">
                  <ArticleCard article={article} />
                </Card>
              ))}
            </div>
            {pagination.total > pagination.pageSize && (
              <Pagination
                current={pagination.current}
                total={pagination.total}
                pageSize={pagination.pageSize}
                onChange={(page) => setPagination((prev) => ({ ...prev, current: page }))}
                showSizeChanger
                onShowSizeChange={(current, size) => setPagination((prev) => ({ ...prev, current, pageSize: size }))}
                showQuickJumper
                showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} bài viết`}
              />
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}