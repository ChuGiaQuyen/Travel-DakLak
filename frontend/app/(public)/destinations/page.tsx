"use client";

import { useState, useEffect, useCallback } from "react";
import { PublicLayout } from "@/components/layout";
import { Card, Select, Input, Empty, Pagination, Tag, Breadcrumb } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import Link from "next/link";
import Image from "next/image";
import { tourismApi, type Destination, type Category, type DestinationListParams } from "@/lib/api/tourism";

const { Meta } = Card;

interface DestinationCardProps {
  destination: Destination;
}

function DestinationCard({ destination }: DestinationCardProps) {
  const firstImage = destination.images?.[0]?.image_url;

  return (
    <Card
      hoverable
      className="h-full transition-shadow hover:shadow-lg"
      cover={firstImage ? (
        <Image
          src={firstImage}
          alt={destination.name}
          fill
          className="h-48 w-full object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
      ) : (
        <div className="h-48 w-full flex items-center justify-center bg-[var(--color-cream)] text-[var(--color-text-tertiary)]">
          <span>🏞️</span>
        </div>
      )}
    >
      <Meta
        title={<Link href={`/destinations/${destination.slug}`} className="text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">{destination.name}</Link>}
        description={
          <>
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
              <Tag color="blue" className="mr-1">{destination.category.name}</Tag>
              <span>{destination.province_name}</span>
            </div>
            <p className="line-clamp-2 text-[var(--color-text-secondary)]">{destination.short_description}</p>
          </>
        }
      />
      <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
        <span className="text-sm text-[var(--color-primary)] font-medium">
          {destination.ticket_price_min ? `${destination.ticket_price_min.toLocaleString()}đ` : "Miễn phí"}
        </span>
        <Link
          href={`/destinations/${destination.slug}`}
          className="text-sm text-[var(--color-primary)] hover:underline"
        >
          Xem chi tiết
        </Link>
      </div>
    </Card>
  );
}

export default function DestinationsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0,
  });
  const [filters, setFilters] = useState<DestinationListParams>({
    page: 1,
    per_page: 12,
    search: "",
    category: "",
    sort: "relevant",
  });

  useEffect(() => {
    tourismApi.getCategories().then((res) => {
      setCategories(res.data.data);
    }).catch(console.error);
  }, []);

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    try {
      const params: DestinationListParams = {
        page: pagination.current,
        per_page: pagination.pageSize,
        ...filters,
      };
      Object.keys(params).forEach((key) => {
        if (params[key as keyof DestinationListParams] === "" || params[key as keyof DestinationListParams] === undefined) {
          delete params[key as keyof DestinationListParams];
        }
      });
      const res = await tourismApi.getDestinations(params);
      setDestinations(res.data.data);
      setPagination((prev) => ({
        ...prev,
        total: res.data.meta.total,
      }));
    } catch {
      console.error("Failed to fetch destinations");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, filters]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDestinations();
  }, [fetchDestinations]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleFilterChange = (key: keyof DestinationListParams, value: string | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleSortChange = (value: string) => {
    handleFilterChange("sort", value as DestinationListParams["sort"]);
  };

  return (
    <PublicLayout>
      <div className="container py-8">
        <Breadcrumb className="mb-6" separator="/">
          <Breadcrumb.Item href="/">Trang chủ</Breadcrumb.Item>
          <Breadcrumb.Item>Khám phá điểm đến</Breadcrumb.Item>
        </Breadcrumb>

        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Khám phá Đắk Lắk</h1>
            <p className="text-[var(--color-text-secondary)] mt-1">Tìm kiếm và khám phá các điểm đến tuyệt đẹp tại tỉnh Đắk Lắk</p>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
            <Input
              placeholder="Tìm kiếm điểm đến..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-64"
              allowClear
              prefix={<SearchOutlined />}
            />
            <Select
              placeholder="Danh mục"
              value={filters.category || ""}
              onChange={(value) => handleFilterChange("category", value)}
              allowClear
              className="w-48"
              style={{ width: "auto" }}
            >
              {categories.map((cat) => (
                <Select.Option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="Sắp xếp"
              value={filters.sort || "relevant"}
              onChange={handleSortChange}
              className="w-40"
              style={{ width: "auto" }}
            >
              <Select.Option value="relevant">Phù hợp nhất</Select.Option>
              <Select.Option value="name">Tên A-Z</Select.Option>
              <Select.Option value="updated_at">Mới nhất</Select.Option>
            </Select>
          </form>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} loading className="h-full" />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Không tìm thấy điểm đến nào phù hợp"
            imageStyle={{ height: 120 }}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-8">
              {destinations.map((destination) => (
                <Card key={destination.id} hoverable className="h-full">
                  <DestinationCard destination={destination} />
                </Card>
              ))}
            </div>
            {pagination.total > pagination.pageSize && (
              <Pagination
                current={pagination.current}
                total={pagination.total}
                pageSize={pagination.pageSize}
                onChange={(page) => setPagination((prev) => ({ ...prev, current: page }))}
                showSizeChanger
                onShowSizeChange={(current, size) => setPagination((prev) => ({ ...prev, current, pageSize: size }))}
                showQuickJumper
                showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} điểm đến`}
              />
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}