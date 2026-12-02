"use client";

import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layout";
import { Card, Row, Col, Image, Descriptions, Tag, Divider, Spin, Empty, Breadcrumb, Alert } from "antd";
import { ClockCircleOutlined, DollarCircleOutlined, CheckCircleOutlined, WarningOutlined, InfoCircleOutlined, CompassOutlined } from "@ant-design/icons";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { tourismApi, type Destination } from "@/lib/api/tourism";

function VerificationBadge({ status }: { status: Destination["verification_status"] }) {
  const configs = {
    verified: { color: "success", icon: <CheckCircleOutlined />, label: "Đã xác minh" },
    unverified: { color: "warning", icon: <WarningOutlined />, label: "Chưa xác minh" },
    demo: { color: "default", icon: <InfoCircleOutlined />, label: "Dữ liệu demo" },
  };
  const config = configs[status];
  return (
    <Tag color={config.color} icon={config.icon}>
      {config.label}
    </Tag>
  );
}

function DestinationDetailContent({ destination }: { destination: Destination }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <Breadcrumb className="mb-2" separator="/">
            <Breadcrumb.Item href="/">Trang chủ</Breadcrumb.Item>
            <Breadcrumb.Item href="/destinations">Khám phá</Breadcrumb.Item>
            <Breadcrumb.Item>{destination.category.name}</Breadcrumb.Item>
            <Breadcrumb.Item>{destination.name}</Breadcrumb.Item>
          </Breadcrumb>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{destination.name}</h1>
            <VerificationBadge status={destination.verification_status} />
            <Tag color="blue">{destination.category.name}</Tag>
          </div>
        </div>
      </div>

      {destination.images && destination.images.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {destination.images.map((img, idx) => (
            <div key={img.id} className="rounded-lg overflow-hidden">
              <Image
                src={img.image_url}
                alt={img.alt_text || `${destination.name} ${idx + 1}`}
                width={600}
                height={400}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <Row gutter={[24, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Mô tả" className="h-full">
            {destination.description ? (
              <div className="prose prose-invert max-w-none whitespace-pre-wrap text-[var(--color-text-secondary)]">
                {destination.description}
              </div>
            ) : (
              <p className="text-[var(--color-text-tertiary)]">Chưa có mô tả chi tiết.</p>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Thông tin cơ bản" size="small" className="h-full sticky top-24">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Địa chỉ" labelStyle={{ fontWeight: 500 }}>
                {destination.address || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Tỉnh/Thành phố" labelStyle={{ fontWeight: 500 }}>
                {destination.province_name || "Đắk Lắk"}
              </Descriptions.Item>
              <Descriptions.Item label="Tọa độ" labelStyle={{ fontWeight: 500 }}>
                {destination.coordinates ? (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${destination.coordinates.lat},${destination.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-primary)] hover:underline flex items-center gap-1"
                    >
                      <CompassOutlined />
                      {destination.coordinates.lat.toFixed(6)}, {destination.coordinates.lng.toFixed(6)}
                    </a>
                ) : (
                  "Chưa cập nhật"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Giờ mở cửa" labelStyle={{ fontWeight: 500 }}>
                {destination.opening_hours && destination.opening_hours.length > 0 ? (
                  <div className="space-y-1">
                    {destination.opening_hours.map((h: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                        <ClockCircleOutlined />
                        {h}
                      </div>
                    ))}
                  </div>
                ) : (
                  "Chưa cập nhật"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Giá vé tham quan" labelStyle={{ fontWeight: 500 }}>
                {destination.ticket_price_min !== null || destination.ticket_price_max !== null ? (
                  <div className="flex items-center gap-2">
                    <DollarCircleOutlined className="text-[var(--color-primary)]" />
                    {destination.ticket_price_min === destination.ticket_price_max
                      ? `${destination.ticket_price_min?.toLocaleString()}đ`
                      : destination.ticket_price_min && destination.ticket_price_max
                      ? `${destination.ticket_price_min.toLocaleString()}đ - ${destination.ticket_price_max.toLocaleString()}đ`
                      : destination.ticket_price_min
                      ? `Từ ${destination.ticket_price_min.toLocaleString()}đ`
                      : destination.ticket_price_max
                      ? `Tối đa ${destination.ticket_price_max.toLocaleString()}đ`
                      : "Miễn phí"}
                  </div>
                ) : (
                  <span className="text-green-600 flex items-center gap-1">
                    <CheckCircleOutlined /> Miễn phí
                  </span>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Thời gian tham quan gợi ý" labelStyle={{ fontWeight: 500 }}>
                {destination.estimated_visit_minutes ? `${destination.estimated_visit_minutes} phút` : "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Liên hệ" labelStyle={{ fontWeight: 500 }}>
                {destination.contact_phone ? (
                  <a href={`tel:${destination.contact_phone}`} className="text-[var(--color-primary)] hover:underline flex items-center gap-1">
                    {destination.contact_phone}
                  </a>
                ) : "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái xác minh" labelStyle={{ fontWeight: 500 }}>
                <VerificationBadge status={destination.verification_status} />
              </Descriptions.Item>
              {destination.source_name && (
                <Descriptions.Item label="Nguồn thông tin" labelStyle={{ fontWeight: 500 }}>
                  <div className="flex items-center gap-2">
                    <InfoCircleOutlined className="text-[var(--color-primary)]" />
                    <span>{destination.source_name}</span>
                    {destination.source_url && (
                      <a href={destination.source_url} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline text-sm">
                        Xem nguồn
                      </a>
                    )}
                  </div>
                </Descriptions.Item>
              )}
              {destination.verified_at && (
                <Descriptions.Item label="Đã xác minh lúc" labelStyle={{ fontWeight: 500 }}>
                  {new Date(destination.verified_at).toLocaleDateString("vi-VN")}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Divider />

      <Card title="Địa điểm liên quan" extra={<Link href={`/destinations?category=${destination.category.slug}`} className="text-[var(--color-primary)] hover:underline">Xem tất cả {'>'}</Link>}>
        {destination.related && destination.related.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {destination.related.map((related) => (
              <Card key={related.id} hoverable className="h-full" cover={related.images?.[0]?.image_url ? (
                <div className="h-48 w-full relative">
                  <Image
                    src={related.images[0].image_url}
                    alt={related.name}
                    width={400}
                    height={300}
                    className="w-full h-full object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  />
                </div>
              ) : (
                <div className="h-48 w-full flex items-center justify-center bg-[var(--color-cream)] text-[var(--color-text-tertiary)]">
                  <span>🏞️</span>
                </div>
              )}>
                <Link href={`/destinations/${related.slug}`}>
                  <div className="p-2">
                    <h4 className="font-medium text-[var(--color-text-primary)] line-clamp-1">{related.name}</h4>
                    <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2 mt-1">{related.short_description}</p>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Empty description="Không có địa điểm liên quan" imageStyle={{ height: 100 }} />
        )}
      </Card>

      {destination.source_name && (
        <Alert
          message="Thông tin tham khảo"
          description={`Dữ liệu được tổng hợp từ: ${destination.source_name}. Vui lòng liên hệ trực tiếp với địa điểm để xác nhận thông tin mới nhất trước khi đi.`}
          type="info"
          showIcon
          className="mt-6"
        />
      )}
    </div>
  );
}

export default function DestinationDetailPage() {
  const params = useParams();
  const slug = params?.["slug"] as string;

  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    tourismApi.getDestination(slug)
      .then((res) => {
        setDestination(res.data.data);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError("NOT_FOUND");
        } else {
          setError("ERROR");
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="container py-12">
          <Spin size="large" tip="Đang tải chi tiết điểm đến..." />
        </div>
      </PublicLayout>
    );
  }

  if (error === "NOT_FOUND" || !destination) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="container py-8">
        <DestinationDetailContent destination={destination!} />
      </div>
    </PublicLayout>
  );
}