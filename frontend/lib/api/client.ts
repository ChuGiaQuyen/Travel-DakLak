import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env["NEXT_PUBLIC_API_BASE_URL"] || "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.data) {
      const data = error.response.data as { message?: string; errors?: Record<string, string[]> };
      if (data.errors) {
        const firstError = Object.values(data.errors)[0];
        return firstError?.[0] || data.message || "Đã xảy ra lỗi";
      }
      return data.message || "Đã xảy ra lỗi";
    }
    return error.message || "Đã xảy ra lỗi kết nối";
  }
  return "Đã xảy ra lỗi không xác định";
};