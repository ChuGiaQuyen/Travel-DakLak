"use client";

import { Input as AntdInput, type InputProps as AntdInputProps, type InputRef } from "antd";
import { type ForwardRefExoticComponent, type RefAttributes, forwardRef } from "react";

interface InputProps extends AntdInputProps {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<InputRef, InputProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className={className}>
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            {label}
            {props.required && <span className="text-[var(--color-error)] ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <AntdInput
          ref={ref}
          id={inputId}
          status={error ? "error" : undefined}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-[var(--color-error)]" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
) as ForwardRefExoticComponent<RefAttributes<HTMLInputElement> & InputProps>;

Input.displayName = "Input";

export default Input;