"use client";

import { Modal as AntdModal, type ModalProps as AntdModalProps } from "antd";

interface ModalProps extends Omit<AntdModalProps, "open" | "onCancel" | "onOk"> {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void | Promise<void>;
  confirmLoading?: boolean;
  cancelText?: string;
  confirmText?: string;
  danger?: boolean;
}

export function Modal({
  open,
  onClose,
  onConfirm,
  confirmLoading,
  cancelText = "Hủy",
  confirmText = "Xác nhận",
  danger = false,
  children,
  ...props
}: ModalProps) {
  const handleOk = async () => {
    if (onConfirm) {
      await onConfirm();
    }
  };

  return (
    <AntdModal
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      okButtonProps={{ loading: confirmLoading, danger }}
      cancelButtonProps={{ onClick: onClose }}
      cancelText={cancelText}
      okText={confirmText}
      centered
      closable
      closeIcon={<span className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]" />}
      {...props}
    >
      {children}
    </AntdModal>
  );
}

Modal.displayName = "Modal";

export default Modal;