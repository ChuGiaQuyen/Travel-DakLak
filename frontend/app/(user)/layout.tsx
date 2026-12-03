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
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>
            <PublicLayout>
              <div className="container py-12">
                <div className="space-y-4">
                  <Skeleton variant="rectangular" height={120} />
                  <Skeleton variant="rectangular" height={120} />
                  <Skeleton variant="rectangular" height={120} />
                </div>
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