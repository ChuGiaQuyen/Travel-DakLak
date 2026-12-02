"use client";

import { useState } from "react";
import { Form, Input, Button, Checkbox, Alert, Card, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockOutlined, UserOutlined, MailOutlined, UnlockOutlined } from "@ant-design/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { toastError } from "@/components/ui";

const { Title, Text } = Typography;

export default function RegisterPage() {
  const [form] = Form.useForm();
  const { register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    terms: boolean;
  }) => {
    setError("");
    setLoading(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      toastError("Đăng ký thành công!");
      router.push("/account/profile");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  const validateConfirmPassword = (_rule: unknown, value: string) => {
    const values = form.getFieldsValue();
    if (value && value !== values.password) {
      return Promise.reject(new Error("Mật khẩu xác nhận không khớp"));
    }
    return Promise.resolve();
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
            Tạo tài khoản mới
          </Title>
          <Text type="secondary" className="mt-2 block">
            Đăng ký để lưu địa điểm yêu thích, tạo lịch trình và sử dụng trợ lý AI.
          </Text>
        </div>

        {error && (
          <Alert
            message="Đăng ký thất bại"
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
            name="name"
            label="Họ và tên"
            rules={[{ required: true, message: "Vui lòng nhập họ và tên" }, { min: 2, message: "Tên quá ngắn" }]}
          >
            <Input prefix={<UserOutlined className="text-[var(--color-text-secondary)]" />} placeholder="Nguyễn Văn An" />
          </Form.Item>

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
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu" },
              { min: 8, message: "Mật khẩu tối thiểu 8 ký tự" },
            ]}
          >
            <Input.Password prefix={<LockOutlined className="text-[var(--color-text-secondary)]" />} placeholder="Mật khẩu" />
          </Form.Item>

          <Form.Item
            name="password_confirmation"
            label="Xác nhận mật khẩu"
            rules={[{ required: true, message: "Vui lòng xác nhận mật khẩu" }, { validator: validateConfirmPassword }]}
          >
            <Input.Password prefix={<UnlockOutlined className="text-[var(--color-text-secondary)]" />} placeholder="Xác nhận mật khẩu" />
          </Form.Item>

          <Form.Item name="terms" valuePropName="checked" className="flex items-start gap-2">
            <Checkbox>
              <span className="text-sm text-[var(--color-text-secondary)]">
                Tôi đồng ý với{" "}
                <Link href="/terms" className="text-[var(--color-primary)] hover:underline">
                  Điều khoản sử dụng
                </Link>
                {" và "}
                <Link href="/privacy" className="text-[var(--color-primary)] hover:underline">
                  Chính sách bảo mật
                </Link>
              </span>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading} className="h-12">
              Tạo tài khoản
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-6 text-center text-[var(--color-text-secondary)]">
          <Text>Đã có tài khoản? </Text>
          <Link href="/login" className="text-[var(--color-primary)] font-medium hover:underline">
            Đăng nhập ngay
          </Link>
        </div>
      </Card>
    </div>
  );
}