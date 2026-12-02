"use client";

import { Button as AntdButton, type ButtonProps as AntdButtonProps } from "antd";
import { type ForwardRefExoticComponent, type RefAttributes, forwardRef } from "react";

interface ButtonProps extends AntdButtonProps {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ loading, children, disabled, ...props }, ref) => {
    return (
      <AntdButton
        ref={ref}
        loading={loading}
        disabled={disabled || loading}
        {...props}
      >
        {children}
      </AntdButton>
    );
  }
) as ForwardRefExoticComponent<RefAttributes<HTMLButtonElement> & ButtonProps>;

Button.displayName = "Button";

export default Button;