"use client";

import { ConfigProvider } from "antd";
import { type ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#173f35",
          colorPrimaryHover: "#245747",
          colorSuccess: "#287a50",
          colorError: "#c0392b",
          colorWarning: "#d6a66a",
          colorInfo: "#173f35",
          borderRadius: 8,
          fontFamily: "var(--font-vietnam-pro), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        },
        components: {
          Button: {
            borderRadius: 8,
            controlHeight: 44,
            fontWeight: 500,
          },
          Card: {
            borderRadius: 12,
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
          },
          Input: {
            borderRadius: 8,
            controlHeight: 44,
          },
          Select: {
            borderRadius: 8,
            controlHeight: 44,
          },
          Modal: {
            borderRadius: 12,
          },
          Table: {
            borderRadius: 8,
          },
          Tag: {
            borderRadius: 6,
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}