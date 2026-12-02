"use client";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui";
import type { ReactNode } from "react";

export default function UserRootLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>
            <PublicLayout>
              <div className="container py-12">
                <Skeleton variant="list" />
              </div>
            </PublicLayout>
          </AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    );
  }

  if (!user) return null;

  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthProvider>
          <PublicLayout>{children}</PublicLayout>
        </AuthProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}