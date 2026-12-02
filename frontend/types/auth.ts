export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "user";
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  interests: string[];
  budget_range: "low" | "medium" | "high" | null;
  travel_pace: "relaxed" | "balanced" | "packed" | null;
  preferred_transport: "motorbike" | "car" | "bus" | "bicycle" | null;
  adults_count: number;
  children_count: number;
  special_needs: string | null;
}

export interface AuthResponse {
  data: {
    user: User;
    token?: string;
  };
  message: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ProfileUpdateData {
  name?: string;
  email?: string;
  current_password?: string;
  new_password?: string;
  new_password_confirmation?: string;
}