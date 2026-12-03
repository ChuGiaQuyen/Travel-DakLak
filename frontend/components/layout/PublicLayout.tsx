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
  CompassOutlined,
  FileTextOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import styles from "./PublicLayout.module.css";

const { Header, Content, Footer } = Layout;

const publicMenuItems = [
  { key: "/", icon: HomeOutlined, label: "Trang chủ" },
  { key: "/destinations", icon: CompassOutlined, label: "Điểm đến" },
  { key: "/travel-guide", icon: FileTextOutlined, label: "Cẩm nang" },
  { key: "/map", icon: CompassOutlined, label: "Bản đồ" },
  { key: "/itinerary-planner", icon: CalendarOutlined, label: "Lập lịch trình" },
];

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const pathname = usePathname();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = publicMenuItems.map((item) => ({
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
    <Layout className={styles.layout} style={{ minHeight: "100vh" }}>
      <Header className={styles.header}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo} aria-label="Đắk Lắk Travel - Trang chủ">
            <AppstoreOutlined className={styles.logoIcon} />
            <span className={styles.logoText}>Đắk Lắk Travel</span>
          </Link>

          <nav className={`${styles.nav} ${mobileMenuOpen ? styles.mobileOpen : ""}`} role="navigation" aria-label="Điều hướng chính">
            <Menu
              mode="horizontal"
              theme="light"
              selectedKeys={[pathname]}
              items={menuItems}
              className={styles.menu}
            />
          </nav>

          <div className={styles.actions}>
            {loading ? (
              <Button variant="text" size="small" disabled>
                Đang tải...
              </Button>
            ) : isAuthenticated ? (
              <>
                <Dropdown
                  menu={{
                    items: [
                      { key: "profile", label: "Hồ sơ", icon: <UserOutlined /> },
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
              </>
            ) : (
              <>
                <Link href="/login" className={styles.authLink}>
                  <LockOutlined />
                  Đăng nhập
                </Link>
                <Link href="/register">
                  <Button size="small" type="primary">Đăng ký</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className={styles.mobileToggle}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
          >
            {mobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
          </button>
        </div>
      </Header>
      <Content className={styles.content}>
        {children}
      </Content>
      <Footer className={styles.footer}>
        <div className={styles.footerContainer}>
          <div className={styles.footerSection}>
            <h4>Đắk Lắk Travel</h4>
            <p>Khám phá vẻ đẹp Tây Nguyên cùng Đắk Lắk Travel</p>
          </div>
          <div className={styles.footerSection}>
            <h4>Liên kết nhanh</h4>
            <ul>
              <li><Link href="/destinations">Điểm đến</Link></li>
              <li><Link href="/travel-guide">Cẩm nang du lịch</Link></li>
              <li><Link href="/map">Bản đồ</Link></li>
              <li><Link href="/itinerary-planner">Lập lịch trình</Link></li>
            </ul>
          </div>
          <div className={styles.footerSection}>
            <h4>Hỗ trợ</h4>
            <ul>
              <li><Link href="/contact">Liên hệ</Link></li>
              <li><Link href="/faq">Câu hỏi thường gặp</Link></li>
              <li><Link href="/privacy">Chính sách bảo mật</Link></li>
              <li><Link href="/terms">Điều khoản sử dụng</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.copyright}>
          © 2024 Đắk Lắk Travel. All rights reserved.
        </div>
      </Footer>
    </Layout>
  );
}