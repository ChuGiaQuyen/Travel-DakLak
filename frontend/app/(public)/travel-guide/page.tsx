import { Metadata } from "next";
import { Suspense } from "react";
import { TravelGuideList } from "./TravelGuideList";

export const metadata: Metadata = {
  title: "Cẩm nang du lịch",
  description: "Bài viết, mẹo và cẩm nang du lịch tại Đắk Lắk",
};

export default function TravelGuidePage() {
  return (
    <div className="py-8">
      <div className="container mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">Cẩm nang du lịch</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Bài viết, mẹo và kinh nghiệm du lịch tại Đắk Lắk</p>
        </div>
        <Suspense fallback={<TravelGuideListSkeleton />}>
          <TravelGuideList />
        </Suspense>
      </div>
    </div>
  );
}

function TravelGuideListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[16/9] bg-[var(--color-border)] rounded-lg mb-3" />
            <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
            <div className="h-4 bg-[var(--color-border)] rounded w-1/2 mb-3" />
            <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}