import { Metadata } from "next";
import { Suspense } from "react";
import { DestinationList } from "./DestinationList";

export const metadata: Metadata = {
  title: "Khám phá điểm đến",
  description: "Tìm kiếm và khám phá các điểm đến du lịch tại Đắk Lắk",
};

export default function DestinationsPage() {
  return (
    <div className="py-8">
      <div className="container mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">Khám phá điểm đến</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Tìm kiếm và khám phá các điểm đến du lịch tuyệt đẹp tại Đắk Lắk</p>
        </div>
        <Suspense fallback={<DestinationListSkeleton />}>
          <DestinationList />
        </Suspense>
      </div>
    </div>
  );
}

function DestinationListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/3] bg-[var(--color-border)] rounded-lg mb-3" />
            <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
            <div className="h-4 bg-[var(--color-border)] rounded w-1/2 mb-3" />
            <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="w-10 h-10 bg-[var(--color-border)] rounded flex items-center justify-center animate-pulse" />
        ))}
      </div>
    </div>
  );
}