"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Form, Input, Button, message, Tabs, Card, Space, Avatar, Alert } from "antd";
import { UserOutlined, LockOutlined, MailOutlined, EditOutlined, SaveOutlined } from "@ant-design/icons";
import { UserLayout } from "@/components/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { authApi } from "@/lib/api/tourism";

export default function ProfilePage() {
  const { user, isAuthenticated, updateProfile, updatePreferences, refreshUser } = useAuth();
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        interests: user.preferences?.interests?.join(", ") || "",
        budget_range: user.preferences?.budget_range || "",
        travel_pace: user.preferences?.travel_pace || "",
        preferred_transport: user.preferences?.preferred_transport || "",
      });
    }
  }, [isAuthenticated, user, form, router]);

  const onProfileFinish = async (values: { name: string; email: string }) => {
    setLoading(true);
    try {
      await updateProfile(values);
      message.success("Cập nhật hồ sơ thành công");
      await refreshUser();
    } catch (error) {
      message.error("Cập nhật hồ sơ thất bại");
    } finally {
      setLoading(false);
    }
  };

  const onPreferencesFinish = async (values: {
    interests: string;
    budget_range: string;
    travel_pace: string;
    preferred_transport: string;
  }) => {
    setPreferencesLoading(true);
    try {
      const preferences = {
        interests: values.interests.split(",").map((i) => i.trim()).filter(Boolean),
        budget_range: values.budget_range || undefined,
        travel_pace: values.travel_pace || undefined,
        preferred_transport: values.preferred_transport || undefined,
      };
      await updatePreferences(preferences);
      message.success("Cập nhật sở thích thành công");
      await refreshUser();
    } catch (error) {
      message.error("Cập nhật sở thích thất bại");
    } finally {
      setPreferencesLoading(false);
    }
  };

  const onPasswordFinish = async (values: { current_password: string; new_password: string; confirm_password: string }) => {
    setLoading(true);
    try {
      await authApi.changePassword({
        current_password: values.current_password,
        password: values.new_password,
        password_confirmation: values.confirm_password,
      });
      message.success("Đổi mật khẩu thành công");
      form.resetFields(["current_password", "new_password", "confirm_password"]);
    } catch (error) {
      message.error("Đổi mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <UserLayout>
      <div className="max-w-3xl mx-auto py-8 space-y-8">
        <header className="flex items-center gap-4">
          <Avatar size={80} icon={<UserOutlined />} className="bg-[var(--color-primary)]" />
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Hồ sơ cá nhân</h1>
            <p className="text-[var(--color-text-secondary)]">Quản lý thông tin tài khoản và sở thích du lịch</p>
          </div>
        </header>

        <Tabs
          defaultActiveKey="profile"
          onChange={setActiveTab}
          items={[
            { key: "profile", label: "Thông tin cá nhân" },
            { key: "preferences", label: "Sở thích du lịch" },
            { key: "password", label: "Đổi mật khẩu" },
          ]}
        >
          {/* Profile Tab */}
          <Tabs.TabPane key="profile" tab="Thông tin cá nhân">
            <Card variant="outlined">
              <Form form={form} layout="vertical" onFinish={onProfileFinish} className="space-y-6">
                <Form.Item name="name" label="Họ và tên" rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}>
                  <Input prefix={<UserOutlined />} placeholder="Nguyễn Văn An" />
                </Form.Item>

                <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Email không hợp lệ" }]}>
                  <Input prefix={<MailOutlined />} placeholder="nguyenvanan@email.com" />
                </Form.Item>

                <Alert
                  message="Thông tin bảo mật"
                  description="Email được dùng để đăng nhập và nhận thông báo. Thay đổi email yêu cầu xác thực lại."
                  type="info"
                  showIcon
                  className="mt-4"
                />

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                    Lưu thay đổi
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Tabs.TabPane>

          {/* Preferences Tab */}
          <Tabs.TabPane key="preferences" tab="Sở thích du lịch">
            <Card variant="outlined">
              <Form form={form} layout="vertical" onFinish={onPreferencesFinish} className="space-y-6">
                <Form.Item name="interests" label="Sở thích (cách nhau bằng dấu phẩy)">
                  <Input.TextArea
                    rows={3}
                    placeholder="Ví dụ: Thiên nhiên, Văn hóa, Ẩm thực, Cà phê, Trekking"
                    showCount
                  />
                </Form.Item>

                <Form.Item name="budget_range" label="Ngân sách thường dùng">
                  <Input placeholder="Ví dụ: 2.000.000 - 5.000.000 VNĐ/ngày" />
                </Form.Item>

                <Form.Item name="travel_pace" label="Tốc độ du lịch">
                  <Input placeholder="Ví dụ: Thư thả / Cân bằng / Dày đặc" />
                </Form.Item>

                <Form.Item name="preferred_transport" label="Phương tiện ưa thích">
                  <Input placeholder="Ví dụ: Xe máy, Ô tô, Máy bay" />
                </Form.Item>

                <Alert
                  message="Tùy chỉnh trải nghiệm"
                  description="Sở thích của bạn giúp AI gợi ý lịch trình và điểm đến phù hợp hơn."
                  type="info"
                  showIcon
                  className="mt-4"
                />

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={preferencesLoading} icon={<SaveOutlined />}>
                    Lưu sở thích
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Tabs.TabPane>

          {/* Password Tab */}
          <Tabs.TabPane key="password" tab="Đổi mật khẩu">
            <Card variant="outlined">
              <Form form={form} layout="vertical" onFinish={onPasswordFinish} className="space-y-6">
                <Form.Item
                  name="current_password"
                  label="Mật khẩu hiện tại"
                  rules={[{ required: true, message: "Vui lòng nhập mật khẩu hiện tại" }]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu hiện tại" />
                </Form.Item>

                <Form.Item
                  name="new_password"
                  label="Mật khẩu mới"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu mới" },
                    { min: 8, message: "Mật khẩu phải có ít nhất 8 ký tự" },
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu mới (ít nhất 8 ký tự)" />
                </Form.Item>

                <Form.Item
                  name="confirm_password"
                  label="Xác nhận mật khẩu mới"
                  rules={[
                    { required: true, message: "Vui lòng xác nhận mật khẩu" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (value !== getFieldValue("new_password")) {
                          return Promise.reject(new Error("Mật khẩu xác nhận không khớp"));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu mới" />
                </Form.Item>

                <Alert
                  message="Bảo mật tài khoản"
                  description="Sử dụng mật khẩu mạnh, không dùng chung với các tài khoản khác."
                  type="info"
                  showIcon
                  className="mt-4"
                />

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                    Đổi mật khẩu
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Tabs.TabPane>
        </Tabs>
      </div>
    </UserLayout>
  );
}