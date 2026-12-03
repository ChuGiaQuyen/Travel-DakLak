"use client";

import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";
import styles from "./Input.module.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = "", id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).slice(2)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;

    return (
      <div className={styles.wrapper}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={`${styles.inputWrapper} ${error ? styles.hasError : ""} ${leftIcon ? styles.hasLeftIcon : ""} ${rightIcon ? styles.hasRightIcon : ""}`}>
          {leftIcon && <span className={styles.iconLeft} aria-hidden="true">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={styles.input}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={`${errorId || ""} ${helperId || ""}`.trim() || undefined}
            {...props}
          />
          {rightIcon && <span className={styles.iconRight} aria-hidden="true">{rightIcon}</span>}
        </div>
        {error && <p id={errorId} className={styles.errorMessage} role="alert">{error}</p>}
        {helperText && !error && <p id={helperId} className={styles.helperText}>{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className = "", id, ...props }, ref) => {
    const textareaId = id || `textarea-${Math.random().toString(36).slice(2)}`;
    const errorId = error ? `${textareaId}-error` : undefined;
    const helperId = helperText ? `${textareaId}-helper` : undefined;

    return (
      <div className={styles.wrapper}>
        {label && (
          <label htmlFor={textareaId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={`${styles.textareaWrapper} ${error ? styles.hasError : ""}`}>
          <textarea
            ref={ref}
            id={textareaId}
            className={styles.textarea}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={`${errorId || ""} ${helperId || ""}`.trim() || undefined}
            {...props}
          />
        </div>
        {error && <p id={errorId} className={styles.errorMessage} role="alert">{error}</p>}
        {helperText && !error && <p id={helperId} className={styles.helperText}>{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, placeholder, className = "", id, ...props }, ref) => {
    const selectId = id || `select-${Math.random().toString(36).slice(2)}`;
    const errorId = error ? `${selectId}-error` : undefined;
    const helperId = helperText ? `${selectId}-helper` : undefined;

    return (
      <div className={styles.wrapper}>
        {label && (
          <label htmlFor={selectId} className={styles.label}>
            {label}
          </label>
        )}
        <div className={`${styles.selectWrapper} ${error ? styles.hasError : ""}`}>
          <select
            ref={ref}
            id={selectId}
            className={styles.select}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={`${errorId || ""} ${helperId || ""}`.trim() || undefined}
            {...props}
          >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {error && <p id={errorId} className={styles.errorMessage} role="alert">{error}</p>}
        {helperText && !error && <p id={helperId} className={styles.helperText}>{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";