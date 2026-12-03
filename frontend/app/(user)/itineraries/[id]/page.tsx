"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { UserLayout } from "@/components/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { itineraryApi } from "@/lib/api/tourism";
import { Itinerary, ItineraryDay } from "@/types/tourism";
import { formatDate, formatCurrency, cn } from "@/lib/utils/formatters";
import {
  CalendarOutlined,
  UserOutlined,
  DollarOutlined,
  CarOutlined,
  StarOutlined,
  EditOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  CompassOutlined,
  ArrowRightOutlined,
  CloseOutlined,
} from "@ant-design/icons";

interface ItineraryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ItineraryDetailPage({ params }: ItineraryDetailPageProps) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [activeDay, setActiveDay] = useState<ItineraryDay | null>(null);

  const fetchItinerary = async () => {
    const { id } = await params;
    setLoading(true);
    try {
      const response = await itineraryApi.get(id);
      setItinerary(response.data?.data || null);
    } catch (error) {
      showToast({ type: "error", message: "Không thể tải lịch trình" });
      router.push("/account/itineraries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    fetchItinerary();
  }, [isAuthenticated, router, fetchItinerary]);

  const handleDelete = async () => {
    if (!itinerary) return;
    if (!window.confirm(`Bạn có chắc muốn xóa lịch trình "${itinerary.title}"?`)) {
      return;
    }

    setDeleting(true);
    try {
      await itineraryApi.delete(itinerary.id);
      showToast({ type: "success", message: "Xóa lịch trình thành công" });
      router.push("/account/itineraries");
    } catch (error) {
      showToast({ type: "error", message: "Không thể xóa lịch trình" });
    } finally {
      setDeleting(false);
    }
  };

  const getTotalItems = (days: ItineraryDay[]) => {
    return days.reduce((sum, day) => sum + day.items.length, 0);
  };

  const getDayCost = (day: ItineraryDay) => {
    return day.items.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="py-12">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto px-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
              <div className="space-y-6">
                <div className="h-48 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  if (!itinerary) {
    return (
      <UserLayout>
        <div className="py-12 max-w-4xl mx-auto px-4">
          <EmptyState
            icon={<CalendarOutlined className="w-12 h-12 text-gray-300" />}
            title="Không tìm thấy lịch trình"
            description="Lịch trình này có thể đã bị xóa hoặc bạn không có quyền truy cập."
            action={<Button onClick={() => router.push("/account/itineraries")}>Quay lại danh sách</Button>}
          />
        </div>
      </UserLayout>
    );
  }

  const days = itinerary.days?.sort((a, b) => a.day_number - b.day_number) || [];

  return (
    <UserLayout>
      <div className="py-8 max-w-4xl mx-auto px-4">
        {/* Header */}
        <header className="mb-8 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)]">{itinerary.title}</h1>
              <p className="text-[var(--color-text-secondary)] mt-1">
                {formatDate(itinerary.start_date)} - {formatDate(itinerary.end_date)} · {itinerary.people_count} người
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`/itineraries/${itinerary.id}/edit`}>
                <Button icon={<EditOutlined />}>Chỉnh sửa</Button>
              </Link>
              <Button variant="outline" icon={<DeleteOutlined />} onClick={handleDelete} loading={deleting} className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10">
                Xóa
              </Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="outlined" className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                  <CalendarOutlined className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-secondary)]">Số ngày</p>
                  <p className="text-xl font-bold text-[var(--color-text-primary)]">{days.length}</p>
                </div>
              </div>
            </Card>
            <Card variant="outlined" className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-sage)]/10 flex items-center justify-center">
                  <StarOutlined className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-secondary)]">Điểm đến</p>
                  <p className="text-xl font-bold text-[var(--color-text-primary)]">{getTotalItems(days)}</p>
                </div>
              </div>
            </Card>
            <Card variant="outlined" className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-error)]/10 flex items-center justify-center">
                  <UserOutlined className="text-[var(--color-error)]" />
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-secondary)]">Số người</p>
                  <p className="text-xl font-bold text-[var(--color-text-primary)]">{itinerary.people_count}</p>
                </div>
              </div>
            </Card>
            <Card variant="outlined" className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <DollarOutlined className="text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-[var(--color-text-secondary)]">Ước tính chi phí</p>
                  <p className="text-xl font-bold text-[var(--color-primary)]">
                    {itinerary.estimated_total ? formatCurrency(itinerary.estimated_total) : "Chưa có"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-[var(--color-text-secondary)] pt-4 border-t border-[var(--color-border)]">
            {itinerary.origin && (
              <span className="flex items-center gap-1">
                <CompassOutlined /> Xuất phát: {itinerary.origin}
              </span>
            )}
            {itinerary.transport && (
              <span className="flex items-center gap-1">
                <CarOutlined /> {itinerary.transport}
              </span>
            )}
            {itinerary.budget && (
              <span className="flex items-center gap-1">
                <DollarOutlined /> Ngân sách: {formatCurrency(itinerary.budget)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className={cn(
                "inline-flex items-center px-2 py-1 text-xs rounded-full",
                itinerary.status === "archived" && "bg-green-100 text-green-700",
                itinerary.status === "saved" && "bg-blue-100 text-blue-700",
                itinerary.status === "generated" && "bg-yellow-100 text-yellow-700",
                "bg-gray-100 text-gray-700"
              )}>
                {itinerary.status === "archived" && "Lưu trữ"}
                {itinerary.status === "saved" && "Đã lưu"}
                {itinerary.status === "generated" && "Đã tạo"}
                {itinerary.status === "draft" && "Nháp"}
              </span>
            </span>
          </div>
        </header>

        {/* Days */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {days.map((day) => (
              <DayTimeline
                key={day.id}
                day={day}
                isActive={activeDay?.id === day.id}
                onClick={() => setActiveDay(activeDay?.id === day.id ? null : day)}
              />
            ))}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Budget Summary */}
            <Card variant="outlined" className="sticky top-24">
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">Tóm tắt chi phí</h3>
              <dl className="space-y-3 text-sm">
                {days.map((day) => (
                  <div key={day.id} className="flex justify-between py-2 border-b border-[var(--color-border)] last:border-0">
                    <dt className="text-[var(--color-text-secondary)]">Ngày {day.day_number} ({formatDate(day.date, { weekday: "short", day: "2-digit", month: "2-digit" })})</dt>
                    <dd className="text-[var(--color-text-primary)] font-medium">{getDayCost(day) > 0 ? formatCurrency(getDayCost(day)) : "Chưa có"}</dd>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t-2 border-[var(--color-border)] text-lg">
                  <dt className="font-bold text-[var(--color-text-primary)]">Tổng cộng</dt>
                  <dd className="font-bold text-[var(--color-primary)]">
                    {itinerary.estimated_total ? formatCurrency(itinerary.estimated_total) : "Chưa có"}
                  </dd>
                </div>
              </dl>
            </Card>

            {/* Quick Actions */}
            <Card variant="outlined" className="sticky top-24" style={{ top: "calc(24px + 280px)" }}>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">Thao tác nhanh</h3>
              <div className="space-y-3">
                <Link href="/itinerary-planner">
                  <Button variant="primary" block icon={<StarOutlined />}>
                    Tạo lịch trình mới
                  </Button>
                </Link>
                <Link href={`/itineraries/${itinerary.id}/edit`}>
                  <Button variant="text" block icon={<EditOutlined />}>
                    Chỉnh sửa lịch trình
                  </Button>
                </Link>
                <Button variant="text" block icon={<DeleteOutlined />} onClick={handleDelete} loading={deleting} className="text-[var(--color-error)] hover:bg-[var(--color-error)]/10">
                  Xóa lịch trình
                </Button>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </UserLayout>
  );
}

interface DayTimelineProps {
  day: ItineraryDay;
  isActive: boolean;
  onClick: () => void;
}

function DayTimeline({ day, isActive, onClick }: DayTimelineProps) {
  return (
    <Card
      variant="outlined"
      className={cn(
        "cursor-pointer transition-all",
        isActive ? "ring-2 ring-[var(--color-primary)]" : "hover:ring-1 hover:ring-[var(--color-primary)]/50"
      )}
      onClick={onClick}
    >
      <div className="p-4 space-y-4">
        {/* Day Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-[var(--color-primary)]">{day.day_number}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
                Ngày {day.day_number} - {formatDate(day.date, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)]">{day.items.length} điểm đến</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3 ml-15">
          {day.items.map((item, index) => (
            <div
              key={item.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-[var(--color-cream)]/50 hover:bg-[var(--color-cream)] transition-colors"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-sm font-medium text-[var(--color-primary)]">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-[var(--color-text-primary)] truncate">{item.title}</h4>
                {item.description && (
                  <p className="text-sm text-[var(--color-text-secondary)] truncate">{item.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[var(--color-text-secondary)]">
                  {item.start_time && item.end_time && (
                    <span className="flex items-center gap-1">
                      <ClockCircleOutlined className="text-[3px]" />
                      {item.start_time} - {item.end_time}
                    </span>
                  )}
                  {item.estimated_cost !== null && (
                    <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
                      <DollarOutlined className="text-[3px]" />
                      {formatCurrency(item.estimated_cost)}
                    </span>
                  )}
                  {item.cost_type === "unknown" && (
                    <span className="inline-flex items-center px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                      Chi phí chưa xác minh
                    </span>
                  )}
                </div>
              </div>
              {item.destination && (
                <Button variant="text" size="small" className="ml-2">
                  <ArrowRightOutlined />
                </Button>
              )}
            </div>
          ))}
        </div>

        {day.notes && (
          <div className="pt-3 border-t border-[var(--color-border)]">
            <p className="text-sm text-[var(--color-text-secondary)]">
              <strong>Ghi chú: </strong>{day.notes}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}