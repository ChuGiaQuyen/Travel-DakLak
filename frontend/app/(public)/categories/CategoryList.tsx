"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { Card } from "@/components/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { categoryApi } from "@/lib/api/tourism";
import { Category } from "@/types/tourism";

interface CategoryCardProps {
  category: Category;
}

function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link href={`/categories/${category.slug}`} className="block group">
      <Card variant="default" hoverable>
        <div className="aspect-square rounded-xl overflow-hidden bg-[var(--color-border)] mb-3 relative">
          {category.icon ? (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {category.icon}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--color-text-secondary)]">
              🏞️
            </div>
          )}
        </div>
        <h3 className="text-lg font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors">
          {category.name}
        </h3>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          {category.destinations_count} điểm đến
        </p>
      </Card>
    </Link>
  );
}

function CategoryCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square bg-[var(--color-border)] rounded-xl mb-3" />
      <div className="h-5 bg-[var(--color-border)] rounded w-3/4 mb-2" />
      <div className="h-4 bg-[var(--color-border)] rounded w-1/2" />
    </div>
  );
}

export function CategoryList() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryApi.list({ is_active: true, per_page: 50 });
        setCategories(response.data?.data || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <CategoryCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--color-text-secondary)]">Chưa có danh mục nào</p>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}