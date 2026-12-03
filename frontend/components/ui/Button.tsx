"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { LoadingOutlined } from "@ant-design/icons";
import styles from "./Button.module.css";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: "primary" | "secondary" | "outline" | "dashed" | "text" | "danger";
  size?: "small" | "middle" | "large";
  block?: boolean;
  icon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      loading = false,
      variant = "primary",
      size = "middle",
      block = false,
      icon,
      disabled,
      className = "",
      ...props
    },
    ref
  ) => {
    const classNames = [
      styles.button,
      styles[variant],
      styles[size],
      block ? styles.block : "",
      loading ? styles.loading : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        className={classNames}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading && <LoadingOutlined className={styles.loadingIcon} spin />}
        {!loading && icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        <span className={loading ? styles.hidden : ""}>{children}</span>
      </button>
    );
  }
);

Button.displayName = "Button";