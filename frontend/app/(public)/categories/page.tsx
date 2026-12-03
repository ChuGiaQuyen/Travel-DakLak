import { Metadata } from "next";
import { Suspense } from "react";
import { CategoryList } from "./CategoryList";

export const metadata: Metadata = {
  title: "Danh mục điểm đến",
  description: "Khám phá các danh mục du lịch tại Đắk Lắk",
};

export default function CategoriesPage() {
  return (
    <div className="py-8">
      <div className="container mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">Danh mục điểm đến</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Khám phá các trải nghiệm du lịch theo danh mục</p>
        </div>
        <Suspense fallback={<CategoryListSkeleton />}>
          <CategoryList />
        </Suspense>
      </div>
    </div>
  );
}

function CategoryListSkeleton() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square bg-[var(--color-border)] rounded-xl mb-3" />
          <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
          <div className="h-4 bg-[var(--color-border)] rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}