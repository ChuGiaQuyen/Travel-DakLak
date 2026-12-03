"use client";

import { HTMLAttributes, forwardRef } from "react";
import styles from "./Skeleton.module.css";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "avatar" | "button" | "input";
  width?: string | number;
  height?: string | number;
  lines?: number;
  active?: boolean;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = "text",
      width,
      height,
      lines,
      active = true,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    const skeletonStyle: React.CSSProperties = {
      ...style,
      width: typeof width === "number" ? `${width}px` : width,
      height: typeof height === "number" ? `${height}px` : height,
    };

    if (variant === "text" && lines && lines > 1) {
      return (
        <div ref={ref} className={`${styles.skeleton} ${styles.text} ${lines > 1 ? styles.multiLine : ""} ${active ? styles.active : ""} ${className}`} style={skeletonStyle} {...props}>
          {Array.from({ length: lines }).map((_, i) => (
            <div key={i} className={styles.line} style={{ width: i === lines - 1 ? "60%" : "100%" }} />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={`${styles.skeleton} ${styles[variant]} ${active ? styles.active : ""} ${className}`}
        style={skeletonStyle}
        {...props}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";

export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  hasAvatar?: boolean;
  hasTitle?: boolean;
  paragraph?: { rows?: number; width?: string | number };
}

export const SkeletonCard = forwardRef<HTMLDivElement, SkeletonCardProps>(
  ({ active = true, hasAvatar = true, hasTitle = true, paragraph, className = "", ...props }, ref) => {
    return (
      <div ref={ref} className={`${styles.card} ${className}`} {...props}>
        {hasAvatar && <Skeleton variant="avatar" active={active} width={80} height={80} />}
        <div className={styles.cardContent} style={{ padding: hasAvatar ? "0 var(--spacing-md)" : "0" }}>
          {hasTitle && <Skeleton variant="text" active={active} width="40%" height={24} />}
          {paragraph && (
            <Skeleton
              variant="text"
              active={active}
              lines={paragraph.rows ?? 3}
              width={paragraph.width ?? "100%"}
              style={{ marginTop: "var(--spacing-md)" }}
            />
          )}
        </div>
      </div>
    );
  }
);

SkeletonCard.displayName = "SkeletonCard";

export interface SkeletonListProps extends HTMLAttributes<HTMLDivElement> {
  count?: number;
  active?: boolean;
  item?: React.ReactNode;
}

export const SkeletonList = forwardRef<HTMLDivElement, SkeletonListProps>(
  ({ count = 5, active = true, item, className = "", ...props }, ref) => {
    return (
      <div ref={ref} className={`${styles.list} ${className}`} {...props}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={styles.listItem}>
            {item || (
              <SkeletonCard
                active={active}
                hasAvatar
                hasTitle
                paragraph={{ rows: 2 }}
              />
            )}
          </div>
        ))}
      </div>
    );
  }
);

SkeletonList.displayName = "SkeletonList";