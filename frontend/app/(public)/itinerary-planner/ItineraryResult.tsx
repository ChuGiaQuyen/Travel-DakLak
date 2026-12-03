"use client";

import Link from "next/link";
import { Alert, Button, Card, Divider, Space, Tag } from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EditOutlined,
  EnvironmentOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  StarOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import type { Itinerary, ItineraryDay, ItineraryItem } from "@/types/tourism";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";

export interface ItineraryMeta {
  costs_unknown_count?: number;
  warnings?: string[];
  data_sources?: Record<string, unknown>;
}

interface ItineraryResultProps {
  itinerary: Itinerary;
  meta?: ItineraryMeta;
  onReset: () => void;
}

const costTypeMeta: Record<ItineraryItem["cost_type"], { label: string; color: string }> = {
  known: { label: "Đã biết", color: "green" },
  estimated: { label: "Ước tính", color: "blue" },
  unknown: { label: "Chưa xác minh", color: "orange" },
};

export default function ItineraryResult({ itinerary, meta, onReset }: ItineraryResultProps) {
  const days = [...(itinerary.days ?? [])].sort((a, b) => a.day_number - b.day_number);
  const warnings = meta?.warnings ?? [];
  const unknownCount = meta?.costs_unknown_count ?? 0;
  const totalItems = days.reduce((sum, day) => sum + day.items.length, 0);
  const hasRouting = (meta?.data_sources as { routing?: string } | undefined)?.routing
    ? (meta?.data_sources as { routing?: string }).routing !== "none"
    : false;

  return (
    <div className="space-y-6">
      <Card variant="outlined" title="Lịch trình gợi ý">
        <div className="space-y-4">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">{itinerary.title}</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                {formatDate(itinerary.start_date)} - {formatDate(itinerary.end_date)} · {itinerary.people_count} người
                {itinerary.origin ? ` · Xuất phát: ${itinerary.origin}` : ""}
              </p>
            </div>
            <Tag color="green">Đã lưu vào tài khoản</Tag>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <SummaryTile
              icon={<CalendarOutlined className="text-[var(--color-primary)]" />}
              label="Số ngày"
              value={`${days.length} ngày`}
            />
            <SummaryTile
              icon={<StarOutlined className="text-[var(--color-primary)]" />}
              label="Điểm đến"
              value={`${totalItems} điểm`}
            />
            <SummaryTile
              icon={<DollarOutlined className="text-yellow-600" />}
              label="Tổng chi phí (đã biết)"
              value={itinerary.estimated_total ? formatCurrency(itinerary.estimated_total) : "Chưa có"}
            />
          </div>

          {unknownCount > 0 && (
            <Alert
              type="warning"
              showIcon
              icon={<WarningOutlined />}
              message={`${unknownCount} điểm đến chưa có giá vé xác minh`}
              description="Các chi phí này không được cộng vào tổng và không được coi là 0 đồng."
            />
          )}

          {warnings.length > 0 && (
            <Alert
              type="info"
              showIcon
              icon={<InfoCircleOutlined />}
              message="Lưu ý về dữ liệu"
              description={
                <ul className="list-disc pl-5 space-y-1">
                  {warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              }
            />
          )}
        </div>
      </Card>

      <div className="space-y-4">
        {days.map((day) => (
          <DayCard key={day.id} day={day} hasRouting={hasRouting} />
        ))}
      </div>

      <Card variant="outlined" title="Nguồn dữ liệu & độ tin cậy">
        <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--color-text-secondary)]">
          <li>Điểm đến: {String((meta?.data_sources as { destinations?: number } | undefined)?.destinations ?? totalItems)} địa điểm được lấy từ cơ sở dữ liệu đã publish.</li>
          <li>Giá vé: {String((meta?.data_sources as { pricing?: string } | undefined)?.pricing ?? "từ cơ sở dữ liệu (known) hoặc chưa xác minh (unknown)")}</li>
          <li>
            Tuyến đường:{" "}
            {hasRouting ? "có nguồn routing" : "chưa có dữ liệu tuyến đường nên không hiển thị khoảng cách/thời gian di chuyển"}
            .
          </li>
        </ul>
        <Divider className="my-3" />
        <p className="text-xs text-[var(--color-text-secondary)]">
          Tổng chi phí chỉ phản ánh các khoản đã biết. Đây là ước tính tham khảo, không phải cam kết về giá thực tế.
        </p>
      </Card>

      <Space wrap>
        <Link href={`/itineraries/${itinerary.id}`}>
          <Button type="primary" icon={<EditOutlined />}>
            Xem &amp; chỉnh sửa chi tiết
          </Button>
        </Link>
        <Button icon={<ReloadOutlined />} onClick={onReset}>
          Tạo lịch trình mới
        </Button>
      </Space>
    </div>
  );
}

function SummaryTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-[var(--color-cream)]/60">
      <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-[var(--color-text-secondary)]">{label}</p>
        <p className="text-base font-semibold text-[var(--color-text-primary)] truncate">{value}</p>
      </div>
    </div>
  );
}

function DayCard({ day, hasRouting }: { day: ItineraryDay; hasRouting: boolean }) {
  const dayCost = day.items.reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0);

  return (
    <Card variant="outlined">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-bold text-[var(--color-primary)]">{day.day_number}</span>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--color-text-primary)]">
              Ngày {day.day_number} - {formatDate(day.date, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              {day.items.length} điểm đến · {dayCost > 0 ? formatCurrency(dayCost) : "Chưa có chi phí đã biết"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 mt-4">
        {day.items.length === 0 && (
          <p className="text-sm text-[var(--color-text-secondary)]">Chưa có hoạt động cho ngày này.</p>
        )}
        {day.items.map((item, index) => {
          const costMeta = costTypeMeta[item.cost_type] ?? costTypeMeta.unknown;
          return (
            <div
              key={item.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-[var(--color-cream)]/50"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-sm font-medium text-[var(--color-primary)]">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-[var(--color-text-primary)]">{item.title}</h4>
                {item.description && (
                  <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">{item.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[var(--color-text-secondary)]">
                  {item.start_time && item.end_time && (
                    <span className="flex items-center gap-1">
                      <ClockCircleOutlined />
                      {item.start_time} - {item.end_time}
                    </span>
                  )}
                  {item.destination_id && (
                    <span className="flex items-center gap-1">
                      <EnvironmentOutlined />
                      Điểm đến
                    </span>
                  )}
                  {item.estimated_cost !== null ? (
                    <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
                      <DollarOutlined />
                      {formatCurrency(item.estimated_cost)}
                    </span>
                  ) : (
                    <span className="text-[var(--color-text-secondary)]">Chi phí chưa xác minh</span>
                  )}
                  <Tag color={costMeta.color}>{costMeta.label}</Tag>
                  {!hasRouting && (
                    <span className="text-[var(--color-text-secondary)]">Chưa có dữ liệu tuyến đường</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {day.notes && (
        <p className="text-sm text-[var(--color-text-secondary)] mt-3">
          <strong>Ghi chú: </strong>
          {day.notes}
        </p>
      )}
    </Card>
  );
}