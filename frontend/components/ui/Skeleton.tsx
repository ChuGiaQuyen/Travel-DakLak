"use client";

import { Skeleton as AntdSkeleton } from "antd";
import { cn } from "@/lib/utils/helpers";

interface SkeletonProps {
  variant?: "text" | "circular" | "rectangular" | "avatar" | "card" | "destination" | "list";
  className?: string;
  active?: boolean;
}

export function Skeleton({ variant = "text", className, active = true, ...props }: SkeletonProps) {
  const baseClassName = cn("w-full", className);

  switch (variant) {
    case "circular":
      return <AntdSkeleton active={active} avatar className={baseClassName} {...props} />;
    case "rectangular":
      return <AntdSkeleton active={active} paragraph={{ rows: 3 }} className={baseClassName} {...props} />;
    case "avatar":
      return <AntdSkeleton active={active} avatar className={baseClassName} {...props} />;
    case "card":
      return (
        <div className={cn("space-y-4", baseClassName)}>
          <AntdSkeleton active={active} className={cn(baseClassName, "aspect-video rounded-lg")} />
          <AntdSkeleton active={active} title={{ width: "60%" }} />
          <AntdSkeleton active={active} paragraph={{ rows: 2, width: "80%" }} />
          <AntdSkeleton active={active} paragraph={{ rows: 1, width: "40%" }} />
        </div>
      );
    case "destination":
      return (
        <div className={cn("space-y-3", baseClassName)}>
          <AntdSkeleton active={active} className="rounded-lg aspect-video" />
          <div className="flex items-center gap-3">
            <AntdSkeleton active={active} avatar />
            <div className="flex-1 space-y-2">
              <AntdSkeleton active={active} title={{ width: "70%" }} />
              <AntdSkeleton active={active} paragraph={{ rows: 1, width: "50%" }} />
            </div>
          </div>
        </div>
      );
    case "list":
      return (
        <div className={cn("space-y-4", baseClassName)}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <AntdSkeleton active={active} className="rounded-lg flex-shrink-0" style={{ width: 120, height: 80 }} />
              <div className="flex-1 space-y-2 min-w-0">
                <AntdSkeleton active={active} title={{ width: "80%" }} />
                <AntdSkeleton active={active} paragraph={{ rows: 1, width: "60%" }} />
                <AntdSkeleton active={active} paragraph={{ rows: 1, width: "40%" }} />
              </div>
            </div>
          ))}
        </div>
      );
    default:
      return <AntdSkeleton active={active} paragraph={{ rows: 1 }} className={baseClassName} {...props} />;
  }
}

export function SkeletonPage() {
  return (
    <div className="container py-8 space-y-8">
      <Skeleton variant="rectangular" className="h-12 w-2/5" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} variant="destination" />
        ))}
      </div>
    </div>
  );
}

export default Skeleton;