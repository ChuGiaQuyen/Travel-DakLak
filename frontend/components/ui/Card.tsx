"use client";

import { Card as AntdCard, type CardProps as AntdCardProps } from "antd";
import { type ReactNode, type ForwardRefExoticComponent, type RefAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils/helpers";

interface CardProps extends Omit<AntdCardProps, "className"> {
  className?: string;
  hoverable?: boolean;
  children: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverable = false, children, ...props }, ref) => {
    return (
      <AntdCard
        ref={ref}
        className={cn(
          "transition-shadow duration-200",
          hoverable && "hover:shadow-lg hover:-translate-y-0.5 cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </AntdCard>
    );
  }
) as ForwardRefExoticComponent<RefAttributes<HTMLDivElement> & CardProps>;

Card.displayName = "Card";

export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  extra?: ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, extra, className }: CardHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-4", className)}>
      <div>
        <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{title}</h3>
        {subtitle && <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
      {extra && <div className="flex-shrink-0">{extra}</div>}
    </div>
  );
}

export interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn("text-[var(--color-text-primary)]", className)}>{children}</div>;
}

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
  divided?: boolean;
}

export function CardFooter({ children, className, divided = true }: CardFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 mt-4 pt-4",
        divided && "border-t border-[var(--color-border)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export default Card;