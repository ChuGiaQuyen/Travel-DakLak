"use client";

import { useState } from "react";
import { Form, Input, Button, Checkbox, Alert, Card, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { toastError } from "@/components/ui";

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm();
  const { login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string; remember: boolean }) => {
    setError("");
    setLoading(true);
    try {
      await login(values.email, values.password);
      toastError("Đăng nhập thành công!");
      router.push("/account/profile");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[var(--color-cream)]">
      <Card className="w-full max-w-md" size="small">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6" aria-label="Đắk Lắk Travel - Trang chủ">
            <span className="text-3xl font-bold text-[var(--color-primary)]">🌿</span>
            <span className="text-2xl font-semibold text-[var(--color-text-primary)]">Đắk Lắk Travel</span>
          </Link>
          <Title level={4} className="text-[var(--color-text-primary)]">
            Đăng nhập tài khoản
          </Title>
          <Text type="secondary" className="mt-2 block">
            Chào mừng bạn quay lại! Nhập thông tin để tiếp tục.
          </Text>
        </div>

        {error && (
          <Alert
            message="Đăng nhập thất bại"
            description={error}
            type="error"
            showIcon
            className="mb-6"
            closable
            onClose={() => setError("")}
          />
        )}

        <Form form={form} onFinish={onFinish} layout="vertical" className="space-y-5">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Vui lòng nhập email" }, { type: "email", message: "Email không hợp lệ" }]}
          >
            <Input prefix={<MailOutlined className="text-[var(--color-text-secondary)]" />} placeholder="nhap@example.com" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password prefix={<LockOutlined className="text-[var(--color-text-secondary)]" />} placeholder="Mật khẩu" />
          </Form.Item>

          <Form.Item name="remember" valuePropName="checked" className="flex items-center justify-between">
            <Checkbox>Ghi nhớ đăng nhập</Checkbox>
            <Link href="/forgot-password" className="text-sm text-[var(--color-primary)] hover:underline">
              Quên mật khẩu?
            </Link>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading} className="h-12">
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-6 text-center text-[var(--color-text-secondary)]">
          <Text>Chưa có tài khoản? </Text>
          <Link href="/register" className="text-[var(--color-primary)] font-medium hover:underline">
            Đăng ký ngay
          </Link>
        </div>
      </Card>
    </div>
  );
}