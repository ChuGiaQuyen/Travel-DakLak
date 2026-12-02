"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout";
import { Table, Button, Modal, Form, Input, Tag, Space, message, Switch, Pagination } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from "@ant-design/icons";
import { adminApi, type Category } from "@/lib/api/admin";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Slug", dataIndex: "slug", key: "slug", width: 150 },
    { title: "Icon", dataIndex: "icon", key: "icon", width: 80, render: (icon: string | null) => icon || "-" },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      key: "is_active",
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? "success" : "default"}>
          {isActive ? "Hoạt động" : "Ẩn"}
        </Tag>
      ),
    },
    {
      title: "Số địa điểm",
      dataIndex: "destinations_count",
      key: "destinations_count",
      width: 100,
      align: "center" as const,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      fixed: "right" as const,
      render: (_: unknown, record: Category) => (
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

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCategories({
        page: pagination.current,
        per_page: pagination.pageSize,
        search: search || undefined,
      });
      setCategories(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.meta.total }));
    } catch {
      message.error("Không thể tải danh sách danh mục");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, search]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
  }, [fetchCategories]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      icon: category.icon || "",
      is_active: category.is_active,
    });
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({ is_active: true });
    setModalOpen(true);
  };

  const handleDelete = (category: Category) => {
    if (window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) {
      adminApi
        .deleteCategory(category.slug)
        .then(() => {
          message.success("Xóa danh mục thành công");
          fetchCategories();
        })
        .catch(() => message.error("Không thể xóa danh mục"));
    }
  };

  const onFinish = async (values: { name: string; slug: string; description?: string; icon?: string; is_active?: boolean }) => {
    try {
      if (editingCategory) {
        await adminApi.updateCategory(editingCategory.slug, values);
        message.success("Cập nhật danh mục thành công");
      } else {
        await adminApi.createCategory(values);
        message.success("Tạo danh mục thành công");
      }
      setModalOpen(false);
      fetchCategories();
    } catch {
      message.error("Thao tác thất bại");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Quản lý danh mục</h1>
            <p className="text-[var(--color-text-secondary)]">Quản lý các danh mục điểm đến du lịch</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Thêm danh mục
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
          dataSource={categories}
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
              showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} danh mục`}
            />
          )}
        </Table>

        <Modal
          title={editingCategory ? "Sửa danh mục" : "Tạo danh mục mới"}
          open={modalOpen}
          onOk={() => form.validateFields().then(onFinish).catch(() => {})}
          onCancel={() => setModalOpen(false)}
          destroyOnClose
          width={600}
        >
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="name" label="Tên danh mục" rules={[{ required: true, message: "Vui lòng nhập tên" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="slug" label="Slug" rules={[{ required: true, message: "Vui lòng nhập slug" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="description" label="Mô tả">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item name="icon" label="Icon (emoji hoặc class)">
              <Input placeholder="🏞️ hoặc fas fa-mountain" />
            </Form.Item>
            <Form.Item name="is_active" label="Trạng thái" valuePropName="checked">
              <Switch checkedChildren="Hoạt động" unCheckedChildren="Ẩn" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </AdminLayout>
  );
}