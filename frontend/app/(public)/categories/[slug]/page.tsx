import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryDestinations } from "./CategoryDestinations";
import { categoryApi } from "@/lib/api/tourism";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const response = await categoryApi.get(slug);
    const category = response.data?.data;
    if (category) {
      return {
        title: `${category.name} - Điểm đến du lịch`,
        description: category.description || `Khám phá các điểm đến thuộc danh mục ${category.name} tại Đắk Lắk`,
      };
    }
  } catch {
    // Ignore errors, will return default metadata
  }
  return {
    title: "Danh mục không tồn tại",
  };
}

export default async function CategoryDetailPage({ params }: Props) {
  const { slug } = await params;

  try {
    const response = await categoryApi.get(slug);
    const category = response.data?.data;

    if (!category || !category.is_active) {
      notFound();
    }

    return (
      <div className="py-8">
        <div className="container mx-auto">
          <Suspense fallback={<CategoryDestinationsSkeleton />}>
            <CategoryDestinations category={category} />
          </Suspense>
        </div>
      </div>
    );
  } catch {
    notFound();
  }
}

function CategoryDestinationsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="animate-pulse">
        <div className="h-8 bg-[var(--color-border)] rounded w-1/2 mb-4" />
        <div className="h-4 bg-[var(--color-border)] rounded w-1/3" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/3] bg-[var(--color-border)] rounded-lg mb-3" />
            <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
            <div className="h-4 bg-[var(--color-border)] rounded w-1/2 mb-3" />
            <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}