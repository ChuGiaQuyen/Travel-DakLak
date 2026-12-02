import Link from "next/link";
import { PublicLayout } from "@/components/layout";

export default function HomePage() {
  return (
    <PublicLayout>
      <div className="container py-12">
        <div className="text-center space-y-8 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[var(--color-text-primary)] leading-tight">
            Đắk Lắk Travel
          </h1>
          <p className="text-xl md:text-2xl text-[var(--color-text-secondary)] leading-relaxed">
            Khám phá đại ngàn — Chạm đến bản sắc
          </p>
          <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
            Nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk. Khám phá điểm đến, văn hóa, ẩm thực, lưu trú
            và tạo lịch trình cá nhân hóa bằng AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/destinations"
              className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              Khám phá ngay
            </Link>
            <Link
              href="/itinerary-planner"
              className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-lg hover:bg-[var(--color-cream)] transition-colors"
            >
              Lập lịch trình AI
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-8 md:grid-cols-3">
          <div className="text-center p-6 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">🏞️</div>
            <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">Điểm đến tuyệt đẹp</h3>
            <p className="text-[var(--color-text-secondary)]">Khám phá thác nước, hồ, vườn quốc gia và di sản văn hóa Đắk Lắk.</p>
          </div>
          <div className="text-center p-6 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">Lập lịch trình AI</h3>
            <p className="text-[var(--color-text-secondary)]">Tạo lịch trình cá nhân hóa theo ngân sách, sở thích và thời gian.</p>
          </div>
          <div className="text-center p-6 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:shadow-lg transition-shadow">
            <div className="text-4xl mb-4">🗺️</div>
            <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">Bản đồ tương tác</h3>
            <p className="text-[var(--color-text-secondary)]">Tìm kiếm, lọc và xem địa điểm trên bản đồ trực quan.</p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}