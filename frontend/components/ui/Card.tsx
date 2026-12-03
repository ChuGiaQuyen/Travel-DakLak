"use client";

import { HTMLAttributes, forwardRef } from "react";
import styles from "./Card.module.css";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "outlined" | "elevated";
  hoverable?: boolean;
  cover?: React.ReactNode;
  actions?: React.ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = "default", hoverable = false, cover, actions, className = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`${styles.card} ${styles[variant]} ${hoverable ? styles.hoverable : ""} ${className}`}
        {...props}
      >
        {cover && <div className={styles.cover}>{cover}</div>}
        <div className={styles.content}>{children}</div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    );
  }
);

Card.displayName = "Card";

export interface CardMetaProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  avatar?: React.ReactNode;
  extra?: React.ReactNode;
}

export const CardMeta = forwardRef<HTMLDivElement, CardMetaProps>(
  ({ title, description, avatar, extra, className = "", children, ...props }, ref) => {
    return (
      <div ref={ref} className={`${styles.meta} ${className}`} {...props}>
        {avatar && <div className={styles.avatar}>{avatar}</div>}
        <div className={styles.metaDetail}>
          <div className={styles.metaTitle}>{title}</div>
          {description && <div className={styles.metaDescription}>{description}</div>}
        </div>
        {extra && <div className={styles.metaExtra}>{extra}</div>}
        {children}
      </div>
    );
  }
);

CardMeta.displayName = "CardMeta";

export interface CardGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4;
  gap?: "small" | "medium" | "large";
}

export const CardGrid = forwardRef<HTMLDivElement, CardGridProps>(
  ({ children, columns = 3, gap = "medium", className = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`${styles.grid} ${styles[`gap${gap.charAt(0).toUpperCase() + gap.slice(1)}`]} ${className}`}
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` } as React.CSSProperties}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardGrid.displayName = "CardGrid";