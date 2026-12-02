"use client";

import { Empty as AntdEmpty, type EmptyProps as AntdEmptyProps } from "antd";
import { Button } from "./Button";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils/helpers";

interface EmptyStateProps extends Omit<AntdEmptyProps, "image"> {
  variant?: EmptyStateVariant;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  description?: ReactNode;
}

type EmptyStateVariant = "default" | "search" | "favorites" | "itinerary" | "chat" | "map";

const variantConfig: Record<EmptyStateVariant, { image: AntdEmptyProps["image"]; description: ReactNode }> = {
  default: {
    image: "simple",
    description: "Không có dữ liệu để hiển thị",
  },
  search: {
    image: "https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.svg",
    description: "Không tìm thấy kết quả phù hợp",
  },
  favorites: {
    image: "https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.svg",
    description: "Bạn chưa lưu địa điểm yêu thích nào",
  },
  itinerary: {
    image: "https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.svg",
    description: "Bạn chưa có lịch trình nào",
  },
  chat: {
    image: "https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.svg",
    description: "Chưa có cuộc hội thoại nào",
  },
  map: {
    image: "https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.svg",
    description: "Không có điểm điểm trên bản đồ",
  },
};

export function EmptyState({
  variant = "default",
  actionLabel,
  onAction,
  description,
  className,
  ...props
}: EmptyStateProps) {
  const config = variantConfig[variant];

  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4", className)}>
      <AntdEmpty
        image={config.image}
        imageStyle={{ height: 120, opacity: 0.6 }}
        description={description ?? config.description}
        {...props}
      />
      {actionLabel && onAction && (
        <Button type="primary" size="middle" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;