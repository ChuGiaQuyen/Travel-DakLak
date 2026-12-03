"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout";
import { Table, Button, Modal, Form, Input, Select, Tag, Space, message, Pagination, DatePicker } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from "@ant-design/icons";
import { Row, Col } from "antd";
import { adminApi, type Category, type Destination, type DestinationImage } from "@/lib/api/admin";
import { ImageUpload } from "@/components/ui/ImageUpload";

const statusTags: Record<string, string> = {
  draft: "default",
  published: "success",
  archived: "warning",
};

const verificationTags: Record<string, string> = {
  verified: "success",
  unverified: "warning",
  demo: "default",
};

interface ImageItem {
  image_url: string;
  alt_text?: string;
  sort_order?: number;
}

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDestination, setEditingDestination] = useState<Destination | null>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [images, setImages] = useState<ImageItem[]>([]);

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    { title: "Tên", dataIndex: "name", key: "name", width: 200 },
    { title: "Slug", dataIndex: "slug", key: "slug", width: 150 },
    { title: "Danh mục", dataIndex: "category", key: "category", width: 120, render: (cat: Category) => cat?.name || "-" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status: string) => (
        <Tag color={statusTags[status] || "default"}>{status}</Tag>
      ),
    },
    {
      title: "Xác minh",
      dataIndex: "verification_status",
      key: "verification_status",
      width: 100,
      render: (status: string) => (
        <Tag color={verificationTags[status] || "default"}>{status}</Tag>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      fixed: "right" as const,
      render: (_: unknown, record: Destination) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} aria-label="Sửa" />
          <Button
            type="text"
            icon={<DeleteOutlined />}
            danger
            onClick={() => handleDelete(record)}
            aria-label="Xóa"
          />
        </Space>
      ),
    },
  ];

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getDestinations({
        page: pagination.current,
        per_page: pagination.pageSize,
        search: search || undefined,
      });
      setDestinations(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.meta.total }));
    } catch {
      message.error("Không thể tải danh sách địa điểm");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, search]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await adminApi.getCategories({ per_page: 100 });
      setCategories(res.data.data);
    } catch {
      console.error("Failed to fetch categories");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDestinations();
    fetchCategories();
  }, [fetchDestinations, fetchCategories]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleEdit = (destination: Destination) => {
    setEditingDestination(destination);
    // Convert DestinationImage[] to ImageItem[]
    const formattedImages: ImageItem[] = (destination.images || []).map((img: DestinationImage) => ({
      image_url: img.image_url,
      alt_text: img.alt_text || undefined,
      sort_order: img.sort_order,
    }));
    setImages(formattedImages);
    form.setFieldsValue({
      category_id: destination.category?.id,
      name: destination.name,
      slug: destination.slug,
      short_description: destination.short_description || "",
      description: destination.description || "",
      address: destination.address || "",
      province_name: destination.province_name || "",
      latitude: destination.latitude?.toString() || "",
      longitude: destination.longitude?.toString() || "",
      opening_hours: destination.opening_hours ? Object.entries(destination.opening_hours).map(([day, hours]) => `${day}: ${hours}`).join("\n") : "",
      ticket_price_min: destination.ticket_price_min?.toString() || "",
      ticket_price_max: destination.ticket_price_max?.toString() || "",
      estimated_visit_minutes: destination.estimated_visit_minutes?.toString() || "",
      contact_phone: destination.contact_phone || "",
      verification_status: destination.verification_status,
      source_name: destination.source_name || "",
      source_url: destination.source_url || "",
      verified_at: destination["verified_at"] ? destination["verified_at"].split("T")[0] : "",
      status: destination.status,
    });
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingDestination(null);
    setImages([]);
    form.resetFields();
    form.setFieldsValue({
      verification_status: "demo",
      status: "draft",
      is_active: true,
    });
    setModalOpen(true);
  };

  const handleDelete = (destination: Destination) => {
    if (window.confirm(`Bạn có chắc muốn xóa địa điểm "${destination.name}"?`)) {
      adminApi
        .deleteDestination(destination.slug)
        .then(() => {
          message.success("Xóa địa điểm thành công");
          fetchDestinations();
        })
        .catch(() => message.error("Không thể xóa địa điểm"));
    }
  };

  const onFinish = async (values: {
    category_id: number;
    name: string;
    slug: string;
    short_description?: string;
    description?: string;
    address?: string;
    province_name?: string;
    latitude?: string;
    longitude?: string;
    opening_hours?: string;
    ticket_price_min?: string;
    ticket_price_max?: string;
    estimated_visit_minutes?: string;
    contact_phone?: string;
    verification_status?: "verified" | "unverified" | "demo";
    source_name?: string;
    source_url?: string;
    verified_at?: string;
    status?: "draft" | "published" | "archived";
  }) => {
    setSubmitting(true);
    try {
      const data = {
        ...values,
        opening_hours: values.opening_hours?.split("\n").filter((h: string) => h.trim()) || [],
        latitude: values.latitude ? parseFloat(values.latitude) : undefined,
        longitude: values.longitude ? parseFloat(values.longitude) : undefined,
        ticket_price_min: values.ticket_price_min ? parseInt(values.ticket_price_min) : undefined,
        ticket_price_max: values.ticket_price_max ? parseInt(values.ticket_price_max) : undefined,
        estimated_visit_minutes: values.estimated_visit_minutes ? parseInt(values.estimated_visit_minutes) : undefined,
        images: images.length > 0 ? images : undefined,
        verified_at: values.verified_at || undefined,
      };

      if (editingDestination) {
        await adminApi.updateDestination(editingDestination.slug, data);
        message.success("Cập nhật địa điểm thành công");
      } else {
        await adminApi.createDestination(data);
        message.success("Tạo địa điểm thành công");
      }
      setModalOpen(false);
      fetchDestinations();
    } catch {
      message.error("Thao tác thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Quản lý địa điểm</h1>
            <p className="text-[var(--color-text-secondary)]">Quản lý các điểm đến du lịch</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Thêm địa điểm
          </Button>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Tìm kiếm theo tên hoặc slug..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            allowClear
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={destinations}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: "max-content" }}
        >
          {pagination.total > pagination.pageSize && (
            <Pagination
              current={pagination.current}
              total={pagination.total}
              pageSize={pagination.pageSize}
              onChange={(page) => setPagination((prev) => ({ ...prev, current: page }))}
              showSizeChanger
              onShowSizeChange={(current, size) => setPagination((prev) => ({ ...prev, current, pageSize: size }))}
              showQuickJumper
              showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} địa điểm`}
            />
          )}
        </Table>

        <Modal
          title={editingDestination ? "Sửa địa điểm" : "Tạo địa điểm mới"}
          open={modalOpen}
          onOk={() => form.validateFields().then(onFinish).catch(() => {})}
          onCancel={() => setModalOpen(false)}
          destroyOnClose
          width={900}
          okButtonProps={{ loading: submitting }}
        >
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="category_id" label="Danh mục" rules={[{ required: true, message: "Vui lòng chọn danh mục" }]}>
              <Select
                options={categories.map((c) => ({ label: c.name, value: c.id }))}
                placeholder="Chọn danh mục"
                showSearch
                allowClear
              />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="name" label="Tên địa điểm" rules={[{ required: true, message: "Vui lòng nhập tên" }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="slug" label="Slug" rules={[{ required: true, message: "Vui lòng nhập slug" }]}>
                  <Input />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="short_description" label="Mô tả ngắn">
              <Input.TextArea rows={2} placeholder="Mô tả ngắn hiển thị trong danh sách" />
            </Form.Item>

            <Form.Item name="description" label="Mô tả chi tiết">
              <Input.TextArea rows={4} placeholder="Mô tả chi tiết cho trang chi tiết" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="address" label="Địa chỉ">
                  <Input placeholder="Địa chỉ chi tiết" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="province_name" label="Tỉnh/Thành phố">
                  <Input placeholder="Đắk Lắk" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="latitude" label="Vĩ độ (Latitude)">
                  <Input placeholder="12.6675" type="number" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="longitude" label="Kinh độ (Longitude)">
                  <Input placeholder="108.0333" type="number" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="opening_hours" label="Giờ mở cửa (mỗi dòng một giờ)">
              <Input.TextArea rows={3} placeholder="Thứ 2 - Thứ 6: 08:00 - 17:00\nThứ 7 - CN: 08:00 - 18:00" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="ticket_price_min" label="Giá vé tối thiểu (đ)">
                  <Input type="number" placeholder="0" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="ticket_price_max" label="Giá vé tối đa (đ)">
                  <Input type="number" placeholder="0" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="estimated_visit_minutes" label="Thời gian tham quan (phút)">
                  <Input type="number" placeholder="60" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="contact_phone" label="Số điện thoại">
                  <Input placeholder="0262 xxx xxx" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="verification_status" label="Trạng thái xác minh" rules={[{ required: true }]}>
                  <Select options={[
                    { label: "Đã xác minh", value: "verified" },
                    { label: "Chưa xác minh", value: "unverified" },
                    { label: "Demo", value: "demo" },
                  ]} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="source_name" label="Nguồn thông tin">
                  <Input placeholder="Ví dụ: Du lịch Đắk Lắk" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="source_url" label="URL nguồn">
                  <Input placeholder="https://example.com" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="verified_at" label="Ngày xác minh">
                  <DatePicker format="YYYY-MM-DD" placeholder="Chọn ngày" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="status" label="Trạng thái xuất bản" rules={[{ required: true }]}>
                  <Select options={[
                    { label: "Nháp", value: "draft" },
                    { label: "Đã xuất bản", value: "published" },
                    { label: "Lưu trữ", value: "archived" },
                  ]} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="images" label="Hình ảnh" noStyle>
              <ImageUpload value={images} onChange={setImages} />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </AdminLayout>
  );
}