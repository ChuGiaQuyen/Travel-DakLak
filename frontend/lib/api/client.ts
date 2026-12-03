import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 30000,
      withCredentials: false,
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.clearToken();
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  getToken(): string | null {
    if (!this.token && typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token");
    }
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  async get<T = unknown>(url: string, params?: Record<string, unknown> | URLSearchParams | object) {
    return this.client.get<T>(url, { params });
  }

  async post<T = unknown>(url: string, data?: unknown, config?: Record<string, unknown>) {
    return this.client.post<T>(url, data, config);
  }

  async put<T = unknown>(url: string, data?: unknown) {
    return this.client.put<T>(url, data);
  }

  async patch<T = unknown>(url: string, data?: unknown) {
    return this.client.patch<T>(url, data);
  }

  async delete<T = unknown>(url: string) {
    return this.client.delete<T>(url);
  }

  async upload<T = unknown>(url: string, formData: FormData) {
    return this.client.post<T>(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
}

export const apiClient = new ApiClient();