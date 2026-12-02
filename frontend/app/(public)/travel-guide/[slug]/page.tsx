"use client";

import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layout";
import { Image, Tag, Breadcrumb, Alert, Empty, Spin } from "antd";
import { CalendarOutlined, UserOutlined, ClockCircleOutlined, TagOutlined } from "@ant-design/icons";
import { notFound, useParams } from "next/navigation";
import { tourismApi, type Article } from "@/lib/api/tourism";
import { Typography } from "antd";

const { Title } = Typography;

function ArticleDetailContent({ article }: { article: Article }) {
  const readTime = article.content ? Math.ceil(article.content.length / 800) : 5;

  return (
    <article className="space-y-8">
      <header className="space-y-4">
        <Breadcrumb className="mb-2" separator="/">
          <Breadcrumb.Item href="/">Trang chủ</Breadcrumb.Item>
          <Breadcrumb.Item href="/travel-guide">Cẩm nang du lịch</Breadcrumb.Item>
          <Breadcrumb.Item>{article.title}</Breadcrumb.Item>
        </Breadcrumb>

        <div className="flex flex-wrap items-center gap-3">
          <Tag color="blue" icon={<TagOutlined />}>Cẩm nang</Tag>
          <Tag color={article.status === "published" ? "success" : "default"}>
            {article.status === "published" ? "Đã xuất bản" : "Nháp"}
          </Tag>
        </div>

        <Title level={1} className="text-[var(--color-text-primary)]">
          {article.title}
        </Title>

        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-secondary)]">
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
          <span className="flex items-center gap-1">
            <ClockCircleOutlined />
            {readTime} phút đọc
          </span>
        </div>
      </header>

      {article.cover_image && (
        <Image
          src={article.cover_image}
          alt={article.title}
          width={1200}
          height={600}
          preview
          className="w-full rounded-xl"
        />
      )}

      <div className="prose prose-invert max-w-none">
        {article.excerpt && (
          <div className="bg-[var(--color-cream)] p-6 rounded-xl border-l-4 border-[var(--color-primary)] mb-8">
            <p className="text-[var(--color-text-secondary)] italic">{article.excerpt}</p>
          </div>
        )}
        {article.content ? (
          <div className="text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-wrap">
            {article.content}
          </div>
        ) : (
          <div className="text-center py-12">
            <Empty description="Nội dung bài viết đang được cập nhật" imageStyle={{ height: 100 }} />
          </div>
        )}
      </div>

      <footer className="border-t border-[var(--color-border)] pt-8">
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-[var(--color-text-tertiary)]">Tags:</span>
          <Tag color="blue">Đắk Lắk</Tag>
          <Tag color="blue">Du lịch</Tag>
          <Tag color="blue">Cẩm nang</Tag>
        </div>
      </footer>

      <Alert
        message="Cập nhật thông tin"
        description="Thông tin trong bài viết có thể thay đổi theo thời gian. Vui lòng kiểm tra lại trước khi áp dụng."
        type="info"
        showIcon
        className="mt-8"
      />
    </article>
  );
}

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = params?.["slug"] as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    tourismApi.getArticle(slug)
      .then((res) => {
        setArticle(res.data.data);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError("NOT_FOUND");
        } else {
          setError("ERROR");
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="container py-12">
          <Spin size="large" tip="Đang tải bài viết..." />
        </div>
      </PublicLayout>
    );
  }

  if (error === "NOT_FOUND" || !article) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="container py-8 max-w-4xl">
        <ArticleDetailContent article={article!} />
      </div>
    </PublicLayout>
  );
}