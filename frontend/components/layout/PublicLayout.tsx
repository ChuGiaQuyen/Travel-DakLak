"use client";

import { Layout } from "antd";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { type ReactNode } from "react";

const { Content } = Layout;

interface PublicLayoutProps {
  children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <Layout className="min-h-screen flex flex-col">
      <Header />
      <Content className="flex-1 w-full">
        <main className="w-full">{children}</main>
      </Content>
      <Footer />
    </Layout>
  );
}

export default PublicLayout;