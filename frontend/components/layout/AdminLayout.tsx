"use client";

import { Layout, Menu, Avatar, Dropdown } from "antd";
import {
  HomeOutlined,
  AppstoreOutlined,
  UserOutlined,
  FileTextOutlined,
  TeamOutlined,
  SolutionOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
} from "@ant-design/icons";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

const { Header: AntHeader, Sider, Content } = Layout;

interface AdminMenuItem {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
}

const adminMenuItems: AdminMenuItem[] = [
  { key: "dashboard", label: "Tổng quan", href: "/admin", icon: <HomeOutlined /> },
  { key: "destinations", label: "Quản lý địa điểm", href: "/admin/destinations", icon: <AppstoreOutlined /> },
  { key: "categories", label: "Quản lý danh mục", href: "/admin/categories", icon: <AppstoreOutlined /> },
  { key: "articles", label: "Quản lý bài viết", href: "/admin/articles", icon: <FileTextOutlined /> },
  { key: "users", label: "Quản lý người dùng", href: "/admin/users", icon: <TeamOutlined /> },
  { key: "reviews", label: "Kiểm duyệt đánh giá", href: "/admin/reviews", icon: <SolutionOutlined /> },
  { key: "ai-settings", label: "Cấu hình AI", href: "/admin/ai-settings", icon: <SettingOutlined /> },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  return (
    <Layout className="min-h-screen" style={{ overflow: "hidden" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-all duration-200"
        breakpoint="md"
        onBreakpoint={(broken) => setMobileMenuOpen(broken)}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-[var(--color-primary)]">🌿</span>
            {!collapsed && <span className="text-lg font-semibold text-[var(--color-text-primary)]">Admin</span>}
          </div>
          <button
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-cream)] hover:text-[var(--color-primary)] transition-colors"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[pathname]}
          items={adminMenuItems.map((item) => ({
            key: item.key,
            label: (
              <Link
                href={item.href}
                className="flex items-center gap-3 w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="text-[var(--color-text-secondary)]">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ),
          }))}
          onClick={({ key }) => {
            const item = adminMenuItems.find((i) => i.key === key);
            if (item?.href) router.push(item.href);
            setMobileMenuOpen(false);
          }}
          style={{ border: "none", background: "transparent" }}
          className="px-2 py-4"
        />

        {!collapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[var(--color-border)]">
            <Dropdown
              menu={{
                items: [
                  { key: "profile", label: "Hồ sơ", icon: <UserOutlined />, onClick: () => router.push("/account/profile") },
                  { key: "logout", label: "Đăng xuất", icon: <LogoutOutlined />, danger: true, onClick: handleLogout },
                ],
              }}
              placement="bottomLeft"
            >
              <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[var(--color-cream)] transition-colors cursor-pointer">
                <Avatar size={36} icon={<UserOutlined />} className="bg-[var(--color-primary)]" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">{user?.name}</p>
                  <p className="text-xs text-[var(--color-text-secondary)] truncate capitalize">{user?.role}</p>
                </div>
              </div>
            </Dropdown>
          </div>
        )}
      </Sider>

      <Layout className="flex-1 flex flex-col">
        <AntHeader
          className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center px-4 md:px-6"
          style={{ position: "sticky", top: 0, zIndex: 10 }}
        >
          <button
            className="md:hidden mr-4 p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-cream)] hover:text-[var(--color-primary)] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
          >
            {mobileMenuOpen ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
            {adminMenuItems.find((item) => item.href === pathname)?.label || "Quản trị"}
          </h1>
        </AntHeader>

        <Content className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </Content>
      </Layout>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </Layout>
  );
}

export default AdminLayout;