"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout";
import { Table, Button, Modal, Form, Input, Select, Tag, Space, message, Pagination, DatePicker } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from "@ant-design/icons";
import { Row, Col } from "antd";
import { adminApi, type Article } from "@/lib/api/admin";

const statusTags: Record<string, string> = {
  draft: "default",
  published: "success",
  archived: "warning",
};

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    { title: "Tiêu đề", dataIndex: "title", key: "title", width: 300 },
    { title: "Slug", dataIndex: "slug", key: "slug", width: 150 },
    { title: "Tác giả", dataIndex: "author", key: "author", width: 120, render: (author: { name: string } | null) => author?.name || "-" },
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
      title: "Ngày xuất bản",
      dataIndex: "published_at",
      key: "published_at",
      width: 150,
      render: (_: unknown, record: Article) => record.published_at ? new Date(record.published_at).toLocaleDateString("vi-VN") : "-",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      fixed: "right" as const,
      render: (_: unknown, record: Article) => (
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

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getArticles({
        page: pagination.current,
        per_page: pagination.pageSize,
        search: search || undefined,
      });
      setArticles(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.meta.total }));
    } catch {
      message.error("Không thể tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, search]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArticles();
  }, [fetchArticles]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleEdit = (article: Article) => {
    setEditingArticle(article);
    form.setFieldsValue({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt || "",
      content: article.content || "",
      cover_image: article.cover_image || "",
      author_id: article.author?.id || "",
      status: article.status,
      published_at: article["published_at"] ? article["published_at"].split("T")[0] : "",
    });
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingArticle(null);
    form.resetFields();
    form.setFieldsValue({ status: "draft" });
    setModalOpen(true);
  };

  const handleDelete = (article: Article) => {
    if (window.confirm(`Bạn có chắc muốn xóa bài viết "${article.title}"?`)) {
      adminApi
        .deleteArticle(article.slug)
        .then(() => {
          message.success("Xóa bài viết thành công");
          fetchArticles();
        })
        .catch(() => message.error("Không thể xóa bài viết"));
    }
  };

  const onFinish = async (values: { title: string; slug: string; excerpt?: string; content: string; cover_image?: string; author_id?: number; status?: "draft" | "published" | "archived"; published_at?: string }) => {
    setSubmitting(true);
    try {
      const data = {
        ...values,
        published_at: values.published_at || undefined,
      };

      if (editingArticle) {
        await adminApi.updateArticle(editingArticle.slug, data);
        message.success("Cập nhật bài viết thành công");
      } else {
        await adminApi.createArticle(data);
        message.success("Tạo bài viết thành công");
      }
      setModalOpen(false);
      fetchArticles();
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
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Quản lý bài viết</h1>
            <p className="text-[var(--color-text-secondary)]">Quản lý các bài viết hướng dẫn du lịch</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Thêm bài viết
          </Button>
        </div>

        <div className="flex gap-4">
          <Input
            placeholder="Tìm kiếm theo tiêu đề hoặc slug..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            allowClear
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={articles}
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
              showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} bài viết`}
            />
          )}
        </Table>

        <Modal
          title={editingArticle ? "Sửa bài viết" : "Tạo bài viết mới"}
          open={modalOpen}
          onOk={() => form.validateFields().then(onFinish).catch(() => {})}
          onCancel={() => setModalOpen(false)}
          destroyOnClose
          width={800}
          okButtonProps={{ loading: submitting }}
        >
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="slug" label="Slug" rules={[{ required: true, message: "Vui lòng nhập slug" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="excerpt" label="Tóm tắt">
              <Input.TextArea rows={3} placeholder="Tóm tắt ngắn hiển thị trong danh sách" />
            </Form.Item>
            <Form.Item name="content" label="Nội dung (HTML)" rules={[{ required: true, message: "Vui lòng nhập nội dung" }]}>
              <Input.TextArea rows={10} placeholder="Nội dung chi tiết bài viết" />
            </Form.Item>
            <Form.Item name="cover_image" label="Ảnh bìa (URL)">
              <Input placeholder="https://example.com/image.jpg" />
            </Form.Item>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="author_id" label="ID tác giả">
                  <Input placeholder="Để trống = tác giả hiện tại" type="number" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
                  <Select options={[
                    { label: "Nháp", value: "draft" },
                    { label: "Đã xuất bản", value: "published" },
                    { label: "Lưu trữ", value: "archived" },
                  ]} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="published_at" label="Ngày xuất bản">
                  <DatePicker format="YYYY-MM-DD" placeholder="Chọn ngày" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </div>
    </AdminLayout>
  );
}