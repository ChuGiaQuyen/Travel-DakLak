import Link from "next/link";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-cream)] text-[var(--color-text-primary)]">
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <h1 className="text-6xl md:text-8xl font-bold text-[var(--color-primary)] mb-6">404</h1>
        <h2 className="text-2xl md:text-3xl font-semibold mb-4">Trang không tồn tại</h2>
        <p className="text-lg text-[var(--color-text-secondary)] mb-8 max-w-xl">
          Xin lỗi, trang bạn đang tìm kiếm không có sẵn hoặc đã bị xóa.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/" className="inline-flex items-center">
            <Button size="large">Về trang chủ</Button>
          </Link>
          <Link href="/destinations" className="inline-flex items-center">
            <Button variant="outline" size="large">Khám phá điểm đến</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
