"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [errorInfo, setErrorInfo] = useState<{ message: string; status: number } | null>(null);

  useEffect(() => {
    if (error?.digest) {
      console.error("Unexpected error:", error);
      setErrorInfo({
        message: "Đã xảy ra lỗi không mong muốn",
        status: 500,
      });
    } else {
      setErrorInfo({
        message: error?.message ?? "Đã xảy ra lỗi",
        status: (error as { status?: number }).status ?? 500,
      });
    }
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-cream)] text-[var(--color-text-primary)]">
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <h1 className="text-6xl md:text-8xl font-bold text-[var(--color-error)] mb-6">
          {errorInfo?.status}
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold mb-4">{errorInfo?.message}</h2>
        <p className="text-lg text-[var(--color-text-secondary)] mb-8 max-w-xl">
          Vui lòng thử lại sau hoặc quay về trang chủ.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => reset()}
            className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/90 transition-colors text-lg"
          >
            Thử lại
          </button>
          <Link href="/" className="inline-flex items-center">
            <Button variant="outline" size="large">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
