import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DestinationDetail } from "./DestinationDetail";
import { destinationApi } from "@/lib/api/tourism";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const response = await destinationApi.get(slug);
    const destination = response.data?.data;
    if (destination) {
      return {
        title: destination.name,
        description: destination.short_description || destination.description?.slice(0, 160) || "Chi tiết điểm đến du lịch tại Đắk Lắk",
        openGraph: {
          title: destination.name,
          description: destination.short_description || "Chi tiết điểm đến du lịch tại Đắk Lắk",
          images: destination.images?.[0]?.image_url ? [{ url: destination.images[0].image_url }] : [],
        },
      };
    }
  } catch {
    // Ignore errors, will return default metadata
  }
  return {
    title: "Điểm đến không tồn tại",
  };
}

export default async function DestinationDetailPage({ params }: Props) {
  const { slug } = await params;

  try {
    const response = await destinationApi.get(slug);
    const destination = response.data?.data;

    if (!destination || destination.status !== "published") {
      notFound();
    }

    return (
      <div className="py-8">
        <div className="container mx-auto">
          <Suspense fallback={<DestinationDetailSkeleton />}>
            <DestinationDetail destination={destination} />
          </Suspense>
        </div>
      </div>
    );
  } catch {
    notFound();
  }
}

function DestinationDetailSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="aspect-[16/9] bg-[var(--color-border)] rounded-xl" />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-8 bg-[var(--color-border)] rounded w-1/2" />
          <div className="h-4 bg-[var(--color-border)] rounded" />
          <div className="h-4 bg-[var(--color-border)] rounded w-3/4" />
          <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          <div className="h-4 bg-[var(--color-border)] rounded w-full" />
          <div className="space-y-4">
            <div className="h-6 bg-[var(--color-border)] rounded w-1/4" />
            <div className="h-32 bg-[var(--color-border)] rounded" />
            <div className="h-32 bg-[var(--color-border)] rounded" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-64 bg-[var(--color-border)] rounded-xl" />
          <div className="h-48 bg-[var(--color-border)] rounded-xl" />
        </div>
      </div>
    </div>
  );
}