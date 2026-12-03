"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, Menu, Button, Avatar, Dropdown, Space } from "antd";
import {
  MenuOutlined,
  CloseOutlined,
  UserOutlined,
  LockOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  HomeOutlined,
  HeartOutlined,
  FileTextOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import styles from "./UserLayout.module.css";

const { Header, Sider, Content } = Layout;

const userMenuItems = [
  { key: "/account/profile", icon: UserOutlined, label: "Hồ sơ" },
  { key: "/account/favorites", icon: HeartOutlined, label: "Yêu thích" },
  { key: "/account/itineraries", icon: FileTextOutlined, label: "Lịch trình" },
  { key: "/account/settings", icon: SettingOutlined, label: "Cài đặt" },
];

interface UserLayoutProps {
  children: React.ReactNode;
}

export function UserLayout({ children }: UserLayoutProps) {
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  const menuItems = userMenuItems.map((item) => ({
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
          <Link href="/">
            <AppstoreOutlined className={styles.logoIcon} />
            <span className={styles.logoText}>Đắk Lắk Travel</span>
          </Link>
        </div>
        <Menu
          mode="inline"
          theme="light"
          selectedKeys={[pathname]}
          items={menuItems}
          className={styles.menu}
        />
        <div className={styles.userInfo}>
          <Avatar size={48} src={user?.avatar} icon={<UserOutlined />}>
            {user?.name?.charAt(0) || "U"}
          </Avatar>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{user?.name || "User"}</span>
            <span className={styles.userEmail}>{user?.email || "user@example.com"}</span>
          </div>
        </div>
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
              <span className={styles.username}>{user?.name || "Tài khoản"}</span>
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