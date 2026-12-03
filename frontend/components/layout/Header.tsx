"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuOutlined, CloseOutlined, UserOutlined, LockOutlined, LogoutOutlined, AppstoreOutlined } from "@ant-design/icons";
import { Button } from "@/components/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import styles from "./Header.module.css";

export function Header() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navigation = [
    { href: "/destinations", label: "Điểm đến" },
    { href: "/travel-guide", label: "Cẩm nang" },
    { href: "/map", label: "Bản đồ" },
    { href: "/itinerary-planner", label: "Lập lịch trình" },
  ];

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`} role="banner">
      <div className={styles.container}>
        <Link href="/" className={styles.logo} aria-label="Đắk Lắk Travel - Trang chủ">
          <AppstoreOutlined className={styles.logoIcon} />
          <span className={styles.logoText}>Đắk Lắk Travel</span>
        </Link>

        <nav className={`${styles.nav} ${mobileMenuOpen ? styles.mobileOpen : ""}`} role="navigation" aria-label="Điều hướng chính">
          <ul className={styles.navList}>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navLink} ${isActive(item.href) ? styles.active : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          {loading ? (
            <Button variant="text" size="small" disabled>
              Đang tải...
            </Button>
          ) : isAuthenticated ? (
            <>
              <Link href="/account/profile" className={styles.userMenu}>
                <UserOutlined />
                <span>{user?.name || "Tài khoản"}</span>
              </Link>
              <Button
                variant="text"
                size="small"
                onClick={logout}
                className={styles.logoutBtn}
              >
                <LogoutOutlined />
                Đăng xuất
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.authLink}>
                <LockOutlined />
                Đăng nhập
              </Link>
              <Link href="/register">
                <Button size="small">Đăng ký</Button>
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
    </header>
  );
}