"use client";

export const dynamic = "force-dynamic";

import { useEffect, type ReactNode } from "react";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui";

function AdminLayoutContent({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>
            <AdminLayout>
              <div className="space-y-6">
                <Skeleton variant="rectangular" height={120} />
                <Skeleton variant="rectangular" height={120} />
              </div>
            </AdminLayout>
          </AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthProvider>
          <AdminLayout>{children}</AdminLayout>
        </AuthProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  // During SSR/static generation, render nothing to avoid context errors
  if (typeof window === "undefined") {
    return null;
  }

  // eslint-disable-next-line react/no-children-prop
  return <AdminLayoutContent children={children} />;
}