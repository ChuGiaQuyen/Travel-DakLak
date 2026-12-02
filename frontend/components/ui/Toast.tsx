"use client";

import { message } from "antd";
import { type ReactNode } from "react";

let messageApi: ReturnType<typeof message.useMessage>[0] | null = null;

export function useToast() {
  const [api, contextHolder] = message.useMessage();
  messageApi = api;

  const toast = {
    success: (content: ReactNode, duration?: number) => api.success(content, duration ?? 3),
    error: (content: ReactNode, duration?: number) => api.error(content, duration ?? 4),
    warning: (content: ReactNode, duration?: number) => api.warning(content, duration ?? 3),
    info: (content: ReactNode, duration?: number) => api.info(content, duration ?? 3),
    loading: (content: ReactNode, duration?: number) => api.loading(content, duration),
    destroy: () => api.destroy(),
  };

  return { toast, contextHolder };
}

export function toastSuccess(content: ReactNode, duration?: number) {
  messageApi?.success(content, duration ?? 3);
}

export function toastError(content: ReactNode, duration?: number) {
  messageApi?.error(content, duration ?? 4);
}

export function toastWarning(content: ReactNode, duration?: number) {
  messageApi?.warning(content, duration ?? 3);
}

export function toastInfo(content: ReactNode, duration?: number) {
  messageApi?.info(content, duration ?? 3);
}

export function toastLoading(content: ReactNode, duration?: number) {
  return messageApi?.loading(content, duration);
}

export function toastDestroy() {
  messageApi?.destroy();
}