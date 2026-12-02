"use client";

import { Layout, Dropdown, Avatar } from "antd";
import { 
  MenuOutlined, 
  UserOutlined, 
  LogoutOutlined, 
  SettingOutlined, 
  HeartOutlined,
  HistoryOutlined,
  AppstoreOutlined,
  BellOutlined
} from "@ant-design/icons";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils/helpers";
import { useAuth } from "@/components/providers/AuthProvider";
import { Skeleton } from "@/components/ui";

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon?: ReactNode;
}

interface HeaderProps {
  children?: ReactNode;
}

const { Header: AntHeader } = Layout;

const publicNavItems: NavItem[] = [
  { key: "destinations", label: "Khám phá", href: "/destinations" },
  { key: "map", label: "Bản đồ", href: "/map" },
  { key: "planner", label: "Lập lịch trình AI", href: "/itinerary-planner" },
  { key: "guide", label: "Cẩm nang", href: "/travel-guide" },
];

const userNavItems: NavItem[] = [
  { key: "profile", label: "Hồ sơ", href: "/account/profile", icon: <UserOutlined /> },
  { key: "preferences", label: "Sở thích", href: "/account/preferences", icon: <SettingOutlined /> },
  { key: "favorites", label: "Yêu thích", href: "/account/favorites", icon: <HeartOutlined /> },
  { key: "itineraries", label: "Lịch trình", href: "/account/itineraries", icon: <AppstoreOutlined /> },
  { key: "chat-history", label: "Lịch sử AI", href: "/account/chat-history", icon: <HistoryOutlined /> },
];

const adminNavItems: NavItem[] = [
  { key: "dashboard", label: "Tổng quan", href: "/admin", icon: <AppstoreOutlined /> },
  { key: "destinations", label: "Địa điểm", href: "/admin/destinations", icon: <AppstoreOutlined /> },
  { key: "categories", label: "Danh mục", href: "/admin/categories", icon: <AppstoreOutlined /> },
  { key: "articles", label: "Bài viết", href: "/admin/articles", icon: <AppstoreOutlined /> },
  { key: "users", label: "Người dùng", href: "/admin/users", icon: <UserOutlined /> },
  { key: "reviews", label: "Đánh giá", href: "/admin/reviews", icon: <BellOutlined /> },
  { key: "ai-settings", label: "Cấu hình AI", href: "/admin/ai-settings", icon: <SettingOutlined /> },
];

export function Header({ children }: HeaderProps) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const getNavItems = () => {
    if (!user) return publicNavItems;
    if (user.role === "admin") return adminNavItems;
    return userNavItems;
  };

  const navItems = getNavItems();

  if (isLoading) {
    return (
      <AntHeader className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-40">
        <div className="container h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2" aria-label="Đắk Lắk Travel - Trang chủ">
            <span className="text-xl font-bold text-[var(--color-primary)]">🌿</span>
            <span className="text-lg font-semibold text-[var(--color-text-primary)]">Đắk Lắk Travel</span>
          </Link>
          <div className="flex items-center gap-4">
            <Skeleton variant="rectangular" className="w-24 h-10" />
            <Skeleton variant="rectangular" className="w-24 h-10" />
            <Skeleton variant="circular" className="w-10 h-10" />
          </div>
        </div>
      </AntHeader>
    );
  }

  interface UserMenuItem {
    key: string;
    label: string;
    icon: ReactNode;
    onClick: () => void;
    danger?: boolean;
  }

  const userMenuItems: UserMenuItem[] = [
    {
      key: "profile",
      label: "Hồ sơ",
      icon: <UserOutlined />,
      onClick: () => { router.push("/account/profile"); setUserMenuOpen(false); },
    },
    {
      key: "settings",
      label: "Cài đặt",
      icon: <SettingOutlined />,
      onClick: () => { router.push("/account/preferences"); setUserMenuOpen(false); },
    },
    {
      key: "logout",
      label: "Đăng xuất",
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  const userDropdownMenu = userMenuItems.map((item) => ({
    key: item.key,
    label: (
      <span className="flex items-center gap-2">
        {item.icon}
        {item.label}
      </span>
    ),
    onClick: item.onClick,
    danger: item.danger,
  }));

  return (
    <AntHeader className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-40 shadow-sm">
      <div className="container h-full flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2" aria-label="Đắk Lắk Travel - Trang chủ">
            <span className="text-xl font-bold text-[var(--color-primary)]">🌿</span>
            <span className="text-lg font-semibold text-[var(--color-text-primary)] hidden sm:block">
              Đắk Lắk Travel
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Điều hướng chính">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-cream)]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {children}

          {!user ? (
            <div className="flex items-center gap-2">
              <Link href="/login" className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors">
                Đăng nhập
              </Link>
              <Link href="/register" className="px-4 py-2 text-sm font-medium bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-hover)] transition-colors">
                Đăng ký
              </Link>
            </div>
          ) : (
            <Dropdown
              menu={{ items: userDropdownMenu }}
              trigger={["click"]}
              open={userMenuOpen}
              onOpenChange={setUserMenuOpen}
              placement="bottomRight"
            >
              <div className="flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-lg hover:bg-[var(--color-cream)] transition-colors">
                <Avatar size={36} icon={<UserOutlined />} className="bg-[var(--color-primary)]" />
                <span className="hidden sm:block text-sm font-medium text-[var(--color-text-primary)]">
                  {user.name}
                </span>
              </div>
            </Dropdown>
          )}

          <button
            className="md:hidden p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-cream)] hover:text-[var(--color-primary)] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <MenuOutlined /> : <MenuOutlined />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] py-4">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "px-3 py-3 rounded-lg text-base font-medium transition-colors border-l-4",
                  pathname === item.href
                    ? "bg-[var(--color-cream)] text-[var(--color-primary)] border-[var(--color-primary)]"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-cream)]"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <div className="pt-4 border-t border-[var(--color-border)] flex flex-col gap-2">
                <Link href="/login" className="px-3 py-2 text-center text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]">
                  Đăng nhập
                </Link>
                <Link href="/register" className="px-3 py-2 text-center bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary-hover)]">
                  Đăng ký
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </AntHeader>
  );
}

export default Header;