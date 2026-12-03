"use client";

import { HTMLAttributes, forwardRef } from "react";
import { Button } from "./Button";
import { Skeleton } from "./Skeleton";
import styles from "./EmptyState.module.css";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  image?: React.ReactNode;
  imageSize?: "small" | "medium" | "large";
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({
    icon,
    title,
    description,
    action,
    image,
    imageSize = "medium",
    className = "",
    children,
    ...props
  }, ref) => {
    return (
      <div
        ref={ref}
        className={`${styles.emptyState} ${styles[imageSize]} ${className}`}
        {...props}
      >
        {image && <div className={styles.image}>{image}</div>}
        {!image && icon && <div className={styles.icon}>{icon}</div>}
        <div className={styles.content}>
          <h3 className={styles.title}>{title}</h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {action && <div className={styles.action}>{action}</div>}
        {children}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";

export interface EmptyStateImageProps extends HTMLAttributes<HTMLImageElement> {
  src: string;
  alt?: string;
  size?: "small" | "medium" | "large";
}

export const EmptyStateImage = forwardRef<HTMLImageElement, EmptyStateImageProps>(
  ({ src, alt = "", size = "medium", className = "", ...props }, ref) => {
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        className={`${styles.customImage} ${styles[size]} ${className}`}
        {...props}
      />
    );
  }
);

EmptyStateImage.displayName = "EmptyStateImage";

export const EmptyStateVariants = {
  noResults: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>}
      title="Không tìm thấy kết quả"
      description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc để tìm kết quả phù hợp."
    />
  ),
  noData: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
      title="Chưa có dữ liệu"
      description="Hiện tại chưa có nội dung nào. Hãy trở lại sau hoặc liên hệ quản trị viên."
    />
  ),
  noFavorites: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" /></svg>}
      title="Chưa có địa điểm yêu thích"
      description="Nhấn vào biểu tượng trái tim trên các địa điểm để thêm vào danh sách yêu thích."
    />
  ),
  noItineraries: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
      title="Chưa có lịch trình"
      description="Tạo lịch trình đầu tiên của bạn để khám phá Đắk Lắk theo cách riêng."
      action={
        <Button variant="primary">Tạo lịch trình</Button>
      }
    />
  ),
  noConnection: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><line x1="1" y1="1" x2="23" y2="23" /><path d="M16.72 11.06A10.94 10.94 0 0119 12.55" /><path d="M5 12.55a10.94 10.94 0 015.17-2.39" /><path d="M10.71 5.05A16 16 0 0122.58 9" /><path d="M1.42 9a15.91 15.91 0 014.7-2.88" /><path d="M8.53 16.11a6 6 0 016.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>}
      title="Mất kết nối"
      description="Không thể tải dữ liệu. Vui lòng kiểm tra kết nối internet và thử lại."
      action={
        <Button variant="primary" onClick={() => window.location.reload()}>
          Thử lại
        </Button>
      }
    />
  ),
  unauthorized: (
    <EmptyState
      icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 text-gray-300"><rect x="2" y="2" width="20" height="20" rx="2" /><line x1="6" y1="10" x2="18" y2="10" /><line x1="6" y1="14" x2="18" y2="14" /></svg>}
      title="Yêu cầu đăng nhập"
      description="Vui lòng đăng nhập để truy cập tính năng này."
      action={
        <Button variant="primary">Đăng nhập</Button>
      }
    />
  ),
};