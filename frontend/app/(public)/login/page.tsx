"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui";
import { Card } from "@/components/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { loginSchema, type LoginInput } from "@/lib/validations/schemas";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { LockOutlined, UserOutlined, MailOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      await login(data.email, data.password);
      showToast({ type: "success", message: "Đăng nhập thành công!" });
      router.push(callbackUrl);
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
      showToast({ type: "error", message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card variant="default" className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Đăng nhập</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Nhập thông tin để truy cập tài khoản</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email"
          type="email"
          placeholder="nhap@email.com"
          leftIcon={<MailOutlined className="text-[var(--color-text-secondary)]" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Mật khẩu"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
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
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
            <span className="text-sm text-[var(--color-text-secondary)]">Ghi nhớ đăng nhập</span>
          </label>
          <Link href="/forgot-password" className="text-sm text-[var(--color-primary)] hover:underline">
            Quên mật khẩu?
          </Link>
        </div>

        <Button type="submit" variant="primary" block size="large" loading={isLoading}>
          Đăng nhập
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-[var(--color-text-secondary)]">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="text-[var(--color-primary)] font-medium hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <ToastProvider position="topRight">
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-[var(--color-cream)]">
        <Suspense fallback={<div className="animate-pulse"><Card variant="outlined" className="w-full max-w-md"><div className="h-8 bg-[var(--color-border)] rounded mb-4" /><div className="h-8 bg-[var(--color-border)] rounded mb-4" /><div className="h-8 bg-[var(--color-border)] rounded mb-4" /><div className="h-10 bg-[var(--color-border)] rounded" /></Card></div>}>
          <LoginForm />
        </Suspense>
      </div>
    </ToastProvider>
  );
}