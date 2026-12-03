"use client";

import { useState, useCallback, ReactNode, createContext, useContext, ReactElement } from "react";
import { createPortal } from "react-dom";
import { CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined, ExclamationCircleOutlined, CloseOutlined } from "@ant-design/icons";
import styles from "./Toast.module.css";

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  type: ToastType;
  message: ReactNode;
  duration?: number;
  closable?: boolean;
  onClose?: () => void;
}

interface ToastContextValue {
  showToast: (toast: Omit<Toast, "id">) => string;
  hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
  position?: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "topCenter" | "bottomCenter";
  maxCount?: number;
}

export function ToastProvider({
  children,
  position = "topRight",
  maxCount = 5,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newToast: Toast = { ...toast, id };

    setToasts((prev) => {
      const updated = [...prev, newToast];
      return updated.slice(-maxCount);
    });

    if (toast.duration !== 0) {
      setTimeout(() => hideToast(id), toast.duration ?? 4500);
    }

    return id;
  }, [maxCount]);

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const icons: Record<ToastType, ReactElement> = {
    success: <CheckCircleOutlined className={styles.iconSuccess} />,
    error: <CloseCircleOutlined className={styles.iconError} />,
    info: <InfoCircleOutlined className={styles.iconInfo} />,
    warning: <ExclamationCircleOutlined className={styles.iconWarning} />,
  };

  const toastElements = toasts.map((toast) => (
    <div
      key={toast.id}
      className={`${styles.toast} ${styles[toast.type]} ${toast.closable ? styles.closable : ""}`}
      role="alert"
      aria-live="polite"
    >
      <div className={styles.iconWrapper}>{icons[toast.type]}</div>
      <div className={styles.content}>{toast.message}</div>
      {toast.closable !== false && (
        <button
          type="button"
          className={styles.closeBtn}
          onClick={() => {
            toast.onClose?.();
            hideToast(toast.id);
          }}
          aria-label="Đóng"
        >
          <CloseOutlined />
        </button>
      )}
    </div>
  ));

  const container = (
    <div
      id="toast-container"
      className={`${styles.container} ${styles[position]}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {toastElements}
    </div>
  );

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      {typeof window !== "undefined" && createPortal(container, document.body)}
    </ToastContext.Provider>
  );
}

export function toastSuccess(message: ReactNode, duration?: number) {
  // This is a helper for non-hook usage, actual toast requires context
  console.warn("toastSuccess requires ToastProvider context");
}

export function toastError(message: ReactNode, duration?: number) {
  console.warn("toastError requires ToastProvider context");
}

export function toastInfo(message: ReactNode, duration?: number) {
  console.warn("toastInfo requires ToastProvider context");
}

export function toastWarning(message: ReactNode, duration?: number) {
  console.warn("toastWarning requires ToastProvider context");
}