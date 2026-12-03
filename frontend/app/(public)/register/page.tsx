"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui";
import { Card } from "@/components/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { registerSchema, type RegisterInput } from "@/lib/validations/schemas";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { LockOutlined, UserOutlined, MailOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";

function RegisterForm() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const password = watch("password");

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      await registerUser(data.name, data.email, data.password, data.password_confirmation);
      showToast({ type: "success", message: "Đăng ký thành công! Đang chuyển hướng..." });
      router.push("/");
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Đăng ký thất bại. Vui lòng thử lại.";
      showToast({ type: "error", message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card variant="default" className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Tạo tài khoản</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Đăng ký để sử dụng đầy đủ tính năng</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Họ và tên"
          type="text"
          placeholder="Nguyễn Văn An"
          leftIcon={<UserOutlined className="text-[var(--color-text-secondary)]" />}
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email"
          type="email"
          placeholder="nguyenvanan@email.com"
          leftIcon={<MailOutlined className="text-[var(--color-text-secondary)]" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Mật khẩu"
          type={showPassword ? "text" : "password"}
          placeholder="Ít nhất 8 ký tự"
          leftIcon={<LockOutlined className="text-[var(--color-text-secondary)]" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
            </button>
          }
          helperText="Ít nhất 8 ký tự"
          error={errors.password?.message}
          {...register("password")}
        />

        <Input
          label="Xác nhận mật khẩu"
          type={showPassword ? "text" : "password"}
          placeholder="Nhập lại mật khẩu"
          leftIcon={<LockOutlined className="text-[var(--color-text-secondary)]" />}
          error={errors.password_confirmation?.message}
          {...register("password_confirmation")}
        />

        <div className="flex items-start gap-2">
          <input type="checkbox" id="terms" required className="mt-1 w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
          <label htmlFor="terms" className="text-sm text-[var(--color-text-secondary)]">
            Tôi đồng ý với{" "}
            <Link href="/terms" className="text-[var(--color-primary)] hover:underline">Điều khoản sử dụng</Link>{" "}
            và{" "}
            <Link href="/privacy" className="text-[var(--color-primary)] hover:underline">Chính sách bảo mật</Link>
          </label>
        </div>

        <Button type="submit" variant="primary" block size="large" loading={isLoading}>
          Tạo tài khoản
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-[var(--color-text-secondary)]">
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-[var(--color-primary)] font-medium hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <ToastProvider position="topRight">
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-[var(--color-cream)]">
        <RegisterForm />
      </div>
    </ToastProvider>
  );
}