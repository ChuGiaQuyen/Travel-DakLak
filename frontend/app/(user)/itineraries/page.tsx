"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Empty, Spin, Table, Button, Tag, Space, Modal, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, FileTextOutlined } from "@ant-design/icons";
import { UserLayout } from "@/components/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { itineraryApi, type Itinerary } from "@/lib/api/tourism";
import { formatDate, cn } from "@/lib/utils/formatters";

export default function ItinerariesPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItineraries = async () => {
    setLoading(true);
    try {
      const response = await itineraryApi.list({ per_page: 20 });
      setItineraries(response.data?.data || []);
    } catch (error) {
      console.error("Failed to fetch itineraries:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    fetchItineraries();
  }, [isAuthenticated, router, fetchItineraries]);

  const handleView = (itinerary: Itinerary) => {
    router.push(`/itineraries/${itinerary.id}`);
  };

  const handleEdit = (itinerary: Itinerary) => {
    router.push(`/itineraries/${itinerary.id}/edit`);
  };

  const handleDelete = async (itinerary: Itinerary) => {
    if (window.confirm(`Bạn có chắc muốn xóa lịch trình "${itinerary.title}"?`)) {
      try {
        await itineraryApi.delete(itinerary.id);
        message.success("Xóa lịch trình thành công");
        fetchItineraries();
      } catch (error) {
        message.error("Không thể xóa lịch trình");
      }
    }
  };

  const columns = [
    { title: "Tiêu đề", dataIndex: "title", key: "title", width: 200 },
    { title: "Ngày đi", dataIndex: "start_date", key: "start_date", width: 120, render: (date: string) => formatDate(date) },
    { title: "Ngày về", dataIndex: "end_date", key: "end_date", width: 120, render: (date: string) => formatDate(date) },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: string) => (
        <Tag color={status === "completed" ? "success" : status === "saved" ? "blue" : "default"}>
          {status === "completed" ? "Hoàn thành" : status === "saved" ? "Đã lưu" : "Nháp"}
        </Tag>
      ),
    },
    {
      title: "Ngân sách",
      dataIndex: "budget",
      key: "budget",
      width: 150,
      render: (budget: number | null) => budget ? `${budget.toLocaleString("vi-VN")} VNĐ` : "Chưa thiết lập",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 180,
      fixed: "right" as const,
      render: (_: unknown, record: Itinerary) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => handleView(record)} aria-label="Xem" />
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} aria-label="Sửa" />
          <Button type="text" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record)} aria-label="Xóa" />
        </Space>
      ),
    },
  ];

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="py-8">
          <Spin size="large" tip="Đang tải lịch trình..." />
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Lịch trình của tôi</h1>
            <p className="text-[var(--color-text-secondary)] mt-1">Quản lý các lịch trình du lịch đã tạo</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push("/itinerary-planner")}>
            Tạo lịch trình mới
          </Button>
        </div>

        {itineraries.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div className="space-y-4">
                <p>Bạn chưa có lịch trình nào</p>
                <Button type="primary" onClick={() => router.push("/itinerary-planner")} icon={<PlusOutlined />}>
                  Tạo lịch trình đầu tiên
                </Button>
              </div>
            }
          />
        ) : (
          <Card variant="default">
            <Table
              columns={columns}
              dataSource={itineraries}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              scroll={{ x: "max-content" }}
            />
          </Card>
        )}
      </div>
    </UserLayout>
  );
}