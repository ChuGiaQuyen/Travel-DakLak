"use client";

import { Fragment, ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseOutlined } from "@ant-design/icons";
import styles from "./Modal.module.css";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  width?: string | number;
  fullscreen?: boolean;
  centered?: boolean;
  closable?: boolean;
  maskClosable?: boolean;
  keyboard?: boolean;
  destroyOnClose?: boolean;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 520,
  fullscreen = false,
  centered = false,
  closable = true,
  maskClosable = true,
  keyboard = true,
  destroyOnClose = false,
  footer,
  className = "",
  bodyClassName = "",
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      modalRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (!keyboard) return;
        if (e.key === "Escape") {
          onClose();
        }
        if (e.key === "Tab") {
          trapFocus(e);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
        previousActiveElement.current?.focus();
      };
    }
  }, [open, onClose, keyboard]);

  const trapFocus = (e: KeyboardEvent) => {
    if (!modalRef.current) return;
    const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement?.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement?.focus();
    }
  };

  const handleMaskClick = (e: React.MouseEvent) => {
    if (maskClosable && e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!open && destroyOnClose) return null;

  const modalContent = (
    <div
      className={`${styles.mask} ${open ? styles.open : ""}`}
      onClick={handleMaskClick}
      role="presentation"
      aria-hidden="true"
    >
      <div
        ref={modalRef}
        className={`${styles.modal} ${fullscreen ? styles.fullscreen : ""} ${centered ? styles.centered : ""} ${open ? styles.open : ""} ${className}`}
        style={{ width: typeof width === "number" ? `${width}px` : width } as React.CSSProperties}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
        tabIndex={-1}
      >
        {(title || closable) && (
          <div className={styles.header}>
            {title && <h2 id="modal-title" className={styles.title}>{title}</h2>}
            {closable && (
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Đóng"
              >
                <CloseOutlined />
              </button>
            )}
          </div>
        )}
        <div className={`${styles.body} ${bodyClassName}`}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );

  if (typeof window === "undefined") return null;

  return createPortal(modalContent, document.body);
}

export interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  content: ReactNode;
  confirmText?: string;
  cancelText?: string;
  confirmLoading?: boolean;
  variant?: "default" | "danger";
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  content,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  confirmLoading = false,
  variant = "default",
}: ConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      centered
      footer={
        <>
          <button
            type="button"
            className="ant-btn"
            onClick={onClose}
            disabled={confirmLoading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`ant-btn ant-btn-primary ${variant === "danger" ? "ant-btn-dangerous" : ""}`}
            onClick={onConfirm}
            disabled={confirmLoading}
          >
            {confirmLoading ? "Đang xử lý..." : confirmText}
          </button>
        </>
      }
    >
      {content}
    </Modal>
  );
}