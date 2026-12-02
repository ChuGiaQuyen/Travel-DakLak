"use client";

import { QueryProvider } from "@/components/providers/QueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { type ReactNode } from "react";

export default function PublicRootLayout({ children }: { children: ReactNode }) {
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