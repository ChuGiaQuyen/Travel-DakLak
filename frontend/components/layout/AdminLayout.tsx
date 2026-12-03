"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MenuOutlined,
  CloseOutlined,
  DashboardOutlined,
  TagOutlined,
  ShopOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Button, Avatar, Dropdown, Space } from "antd";
import { useAuth } from "@/components/providers/AuthProvider";
import styles from "./AdminLayout.module.css";

const { Header, Sider, Content } = Layout;

const adminMenuItems = [
  { key: "/admin", icon: DashboardOutlined, label: "Tổng quan" },
  { key: "/admin/destinations", icon: ShopOutlined, label: "Điểm đến" },
  { key: "/admin/categories", icon: TagOutlined, label: "Danh mục" },
  { key: "/admin/articles", icon: FileTextOutlined, label: "Bài viết" },
  { key: "/admin/users", icon: UserOutlined, label: "Người dùng" },
  { key: "/admin/settings", icon: SettingOutlined, label: "Cài đặt" },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  const menuItems = adminMenuItems.map((item) => ({
    key: item.key,
    label: (
      <Link href={item.key} onClick={() => setMobileMenuOpen(false)}>
        <item.icon style={{ marginRight: 8 }} />
        {item.label}
      </Link>
    ),
  }));

  const handleLogout = () => {
    logout();
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={styles.sider}
        breakpoint="lg"
        onCollapse={(collapsed) => setCollapsed(collapsed)}
      >
        <div className={styles.logo}>
          <h2>Admin</h2>
        </div>
        <Menu
          mode="inline"
          theme="dark"
          selectedKeys={[pathname]}
          items={menuItems}
          className={styles.menu}
        />
      </Sider>
      <Layout className={styles.layout}>
        <Header className={styles.header}>
          <Button
            type="text"
            icon={collapsed ? <MenuOutlined /> : <CloseOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className={styles.toggleBtn}
            aria-label={collapsed ? "Mở menu" : "Đóng menu"}
          />
          <div className={styles.spacer} />
          <Dropdown
            menu={{
              items: [
                { key: "profile", label: "Hồ sơ", icon: <UserOutlined /> },
                { key: "settings", label: "Cài đặt", icon: <SettingOutlined /> },
                { type: "divider" },
                { key: "logout", label: "Đăng xuất", icon: <LogoutOutlined />, danger: true },
              ],
              onClick: ({ key }) => {
                if (key === "logout") handleLogout();
              },
            }}
          >
            <Space>
              <Avatar size={32} src={user?.avatar} icon={<UserOutlined />}>
                {user?.name?.charAt(0) || "U"}
              </Avatar>
              <span className={styles.username}>{user?.name || "Admin"}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content className={styles.content}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}