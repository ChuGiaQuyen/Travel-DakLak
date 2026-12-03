import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui";
import { destinationApi } from "@/lib/api/tourism";
import { Card, CardGrid } from "@/components/ui/Card";
import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState, EmptyStateVariants } from "@/components/ui/EmptyState";
import { formatCurrency, truncate } from "@/lib/utils/formatters";
import { Suspense } from "react";

async function FeaturedDestinations() {
  const response = await destinationApi.list({ per_page: 6, sort_by: "created_at", sort_order: "desc" });
  const destinations = response.data?.data || [];

  if (destinations.length === 0) {
    return EmptyStateVariants.noData;
  }

  return (
    <CardGrid columns={3} gap="medium">
      {destinations.map((destination) => (
        <Card key={destination.id} variant="default" hoverable cover={
          destination.images?.[0] ? (
            <Image
              fill
              src={destination.images[0].image_url}
              alt={destination.images[0].alt_text || destination.name}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : null
        }>
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2 line-clamp-1">{destination.name}</h3>
          {destination.category && (
            <span className="inline-block px-2 py-1 text-xs bg-[var(--color-sage)] text-[var(--color-text-primary)] rounded-full mb-2">
              {destination.category.name}
            </span>
          )}
          {destination.short_description && (
            <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2 mb-3">{truncate(destination.short_description, 120)}</p>
          )}
          <div className="flex items-center justify-between">
            {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
              <span className="text-sm font-medium text-[var(--color-primary)]">
                {formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}
              </span>
            )}
            <Link href={`/destinations/${destination.slug}`}>
              <Button variant="outline" size="small">Xem chi tiết</Button>
            </Link>
          </div>
        </Card>
      ))}
    </CardGrid>
  );
}

function FeaturedDestinationsSkeleton() {
  return (
    <CardGrid columns={3} gap="medium">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} active hasAvatar hasTitle paragraph={{ rows: 2 }} />
      ))}
    </CardGrid>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="relative min-h-[60vh] flex items-center justify-center bg-[var(--color-primary)] text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-pattern.svg')] opacity-10" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-primary)] to-transparent" aria-hidden="true" />
        <div className="container relative z-10 py-20 px-4 md:px-8 lg:px-12">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Khám phá đại ngàn — Chạm đến bản sắc
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
              Nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk. Khám phá điểm đến, văn hóa, ẩm thực, lưu trú và tạo lịch trình cá nhân hóa bằng AI.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/destinations">
                <Button size="large" variant="secondary">Khám phá điểm đến</Button>
              </Link>
              <Link href="/itinerary-planner">
                <Button size="large" variant="outline">Tạo lịch trình AI</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-12">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">Điểm đến nổi bật</h2>
              <p className="text-[var(--color-text-secondary)] mt-1">Các địa điểm được yêu thích nhất tại Đắk Lắk</p>
            </div>
            <Link href="/destinations">
              <Button variant="text">Xem tất cả <span aria-hidden="true">→</span></Button>
            </Link>
          </div>
          <Suspense fallback={<FeaturedDestinationsSkeleton />}>
            <FeaturedDestinations />
          </Suspense>
        </div>
      </section>

      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-12 bg-[var(--color-surface)]">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-6 md:gap-8">
            <FeatureCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>}
              title="Thiên nhiên hùng vĩ"
              description="Thác nước, hồ nước, rừng nguyên sinh và vườn quốc gia Yok Đôn"
              href="/categories/thien-nhien"
            />
            <FeatureCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>}
              title="Văn hóa bản sắc"
              description="Nhà rồng, gồng, dân ca, múa xoè và lễ hội truyền thống các dân tộc"
              href="/categories/van-hoa"
            />
            <FeatureCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M18 8h1a4 4 0 0 1 0 8h-1M9 8h1v8H9z" /></svg>}
              title="Ẩm thực đặc trưng"
              description="Cà phê Buôn Ma Thuột, cơm lam, gà nướng, nem nướng và đặc sản vùng cao"
              href="/categories/am-thuc"
            />
            <FeatureCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>}
              title="Lưu trú thoải mái"
              description="Khách sạn, resort, homestay và glamping gần các điểm du lịch"
              href="/categories/luu-tru"
            />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-12">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-4">
            Tạo lịch trình cá nhân hóa với AI
          </h2>
          <p className="text-[var(--color-text-secondary)] mb-8 max-w-2xl mx-auto">
            Chỉ cần cho AI biết sở thích, ngân sách và thời gian — AI sẽ tạo lịch trình chi tiết theo ngày,
            ước tính chi phí và gợi ý điểm đến phù hợp nhất.
          </p>
          <Link href="/itinerary-planner">
            <Button size="large" variant="primary">Bắt đầu lập lịch trình</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, href }: { icon: React.ReactNode; title: string; description: string; href: string }) {
  return (
    <Link href={href} className="group p-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl hover:border-[var(--color-primary)] hover:shadow-lg transition-all duration-300">
      <div className="text-[var(--color-primary)] mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">{title}</h3>
      <p className="text-[var(--color-text-secondary)] text-sm">{description}</p>
    </Link>
  );
}