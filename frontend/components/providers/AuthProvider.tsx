"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { apiClient } from "@/lib/api/client";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: "admin" | "editor" | "user";
  email_verified_at?: string;
  preferences?: UserPreferences;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  interests?: string[];
  budget_range?: string;
  travel_pace?: string;
  preferred_transport?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, password_confirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await apiClient.get<{ user: User; token?: string }>("/auth/me");
      if (response.data?.user) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const response = await apiClient.post<{ user: User; token: string }>("/auth/login", { email, password });
    if (response.data?.user) {
      setUser(response.data.user);
      if (response.data.token) {
        apiClient.setToken(response.data.token);
      }
    }
  };

  const register = async (name: string, email: string, password: string, password_confirmation: string) => {
    const response = await apiClient.post<{ user: User; token: string }>("/auth/register", { name, email, password, password_confirmation });
    if (response.data?.user) {
      setUser(response.data.user);
      if (response.data.token) {
        apiClient.setToken(response.data.token);
      }
    }
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      apiClient.clearToken();
      setUser(null);
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    const response = await apiClient.put<{ user: User }>("/account/profile", data);
    if (response.data?.user) {
      setUser(response.data.user);
    }
  };

  const updatePreferences = async (preferences: Partial<UserPreferences>) => {
    const response = await apiClient.put<{ user: User }>("/account/preferences", preferences);
    if (response.data?.user) {
      setUser(response.data.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
        updatePreferences,
      }}
    >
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