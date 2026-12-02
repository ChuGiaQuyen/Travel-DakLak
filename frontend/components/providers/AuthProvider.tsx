"use client";

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react";
import { api } from "@/lib/api/client";
import type { User } from "@/types/auth";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  updatePreferences: (data: Record<string, unknown>) => Promise<void>;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me");
      if (response.data.data) {
        if (mountedRef.current) {
          setUser(response.data.data);
        }
      }
    } catch {
      // Ignore errors
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });

    if (!response.data.data) {
      throw new Error(response.data.message || "Đăng nhập thất bại");
    }

    setUser(response.data.data.user);
  };

  const register = async (data: RegisterData) => {
    const response = await api.post("/auth/register", data);

    if (!response.data.data) {
      throw new Error(response.data.message || "Đăng ký thất bại");
    }

    setUser(response.data.data.user);
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  const updateProfile = async (data: Partial<User>) => {
    const response = await api.put("/account/profile", data);

    if (!response.data.data) {
      throw new Error(response.data.message || "Cập nhật thất bại");
    }

    setUser(response.data.data);
  };

  const updatePreferences = async (data: Record<string, unknown>) => {
    const response = await api.put("/account/preferences", data);

    if (!response.data.data) {
      throw new Error(response.data.message || "Cập nhật sở thích thất bại");
    }

    setUser(response.data.data);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}