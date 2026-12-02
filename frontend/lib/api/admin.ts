import { api } from "./client";
import type {
  Category,
  Destination,
  DestinationImage,
  Article,
  PaginatedResponse,
  DestinationListParams,
  ArticleListParams,
} from "@/types/tourism";

export type {
  Category,
  Destination,
  DestinationImage,
  Article,
  PaginatedResponse,
  DestinationListParams,
  ArticleListParams,
};

export const adminApi = {
  // Categories
  getCategories: (params?: { page?: number; per_page?: number; search?: string; is_active?: boolean }) =>
    api.get<PaginatedResponse<Category>>("/admin/categories", { params }),

  createCategory: (data: { name: string; slug: string; description?: string; icon?: string; is_active?: boolean }) =>
    api.post<{ data: Category; message: string }>("/admin/categories", data),

  updateCategory: (slug: string, data: Partial<{ name: string; slug: string; description?: string; icon?: string; is_active?: boolean }>) =>
    api.put<{ data: Category; message: string }>(`/admin/categories/${slug}`, data),

  deleteCategory: (slug: string) =>
    api.delete<{ data: null; message: string }>(`/admin/categories/${slug}`),

  // Destinations
  getDestinations: (params?: DestinationListParams & { category_id?: number; status?: string; verification_status?: string }) =>
    api.get<PaginatedResponse<Destination>>("/admin/destinations", { params }),

  createDestination: (data: {
    category_id: number;
    name: string;
    slug: string;
    short_description?: string;
    description?: string;
    address?: string;
    province_name?: string;
    latitude?: number;
    longitude?: number;
    opening_hours?: string[];
    ticket_price_min?: number;
    ticket_price_max?: number;
    estimated_visit_minutes?: number;
    contact_phone?: string;
    verification_status?: "verified" | "unverified" | "demo";
    source_name?: string;
    source_url?: string;
    verified_at?: string;
    status?: "draft" | "published" | "archived";
    images?: { image_url: string; alt_text?: string; sort_order?: number }[];
  }) => api.post<{ data: Destination; message: string }>("/admin/destinations", data),

  updateDestination: (slug: string, data: Partial<{
    category_id: number;
    name: string;
    slug: string;
    short_description?: string;
    description?: string;
    address?: string;
    province_name?: string;
    latitude?: number;
    longitude?: number;
    opening_hours?: string[];
    ticket_price_min?: number;
    ticket_price_max?: number;
    estimated_visit_minutes?: number;
    contact_phone?: string;
    verification_status?: "verified" | "unverified" | "demo";
    source_name?: string;
    source_url?: string;
    verified_at?: string;
    status?: "draft" | "published" | "archived";
    images?: { image_url: string; alt_text?: string; sort_order?: number }[];
  }>) => api.put<{ data: Destination; message: string }>(`/admin/destinations/${slug}`, data),

  deleteDestination: (slug: string) =>
    api.delete<{ data: null; message: string }>(`/admin/destinations/${slug}`),

  // Articles
  getArticles: (params?: ArticleListParams & { status?: string }) =>
    api.get<PaginatedResponse<Article>>("/admin/articles", { params }),

  createArticle: (data: {
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    cover_image?: string;
    author_id?: number;
    status?: "draft" | "published" | "archived";
    published_at?: string;
  }) => api.post<{ data: Article; message: string }>("/admin/articles", data),

  updateArticle: (slug: string, data: Partial<{
    title: string;
    slug: string;
    excerpt?: string;
    content?: string;
    cover_image?: string;
    author_id?: number;
    status?: "draft" | "published" | "archived";
    published_at?: string;
  }>) => api.put<{ data: Article; message: string }>(`/admin/articles/${slug}`, data),

  deleteArticle: (slug: string) =>
    api.delete<{ data: null; message: string }>(`/admin/articles/${slug}`),

  // Image upload
  uploadImage: (formData: FormData) =>
    api.post<{ data: { url: string }; message: string }>("/admin/images/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};