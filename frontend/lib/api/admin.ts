import { apiClient } from "./client";
import { PaginatedResponse, User, Category, Destination, DestinationImage, Article } from "@/types/tourism";

export const adminApi = {
  // Categories
  getCategories: (params?: { search?: string; is_active?: boolean; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Category>>("/admin/categories", params),

  getCategory: (slug: string) =>
    apiClient.get<{ data: Category }>(`/admin/categories/${slug}`),

  createCategory: (data: { name: string; slug: string; description?: string; icon?: string; is_active?: boolean }) =>
    apiClient.post<{ data: Category }>("/admin/categories", data),

  updateCategory: (slug: string, data: { name?: string; slug?: string; description?: string; icon?: string; is_active?: boolean }) =>
    apiClient.put<{ data: Category }>(`/admin/categories/${slug}`, data),

  deleteCategory: (slug: string) =>
    apiClient.delete(`/admin/categories/${slug}`),

  // Destinations
  getDestinations: (params?: { search?: string; category_id?: string; status?: string; verification_status?: string; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Destination>>("/admin/destinations", params),

  getDestination: (slug: string) =>
    apiClient.get<{ data: Destination }>(`/admin/destinations/${slug}`),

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
  }) => apiClient.post<{ data: Destination }>("/admin/destinations", data),

  updateDestination: (slug: string, data: {
    category_id?: number;
    name?: string;
    slug?: string;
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
  }) => apiClient.put<{ data: Destination }>(`/admin/destinations/${slug}`, data),

  deleteDestination: (slug: string) =>
    apiClient.delete(`/admin/destinations/${slug}`),

  uploadImage: (formData: FormData) =>
    apiClient.upload<{ data: { url: string } }>("/admin/images/upload", formData),

  // Articles
  getArticles: (params?: { search?: string; status?: string; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Article>>("/admin/articles", params),

  getArticle: (slug: string) =>
    apiClient.get<{ data: Article }>(`/admin/articles/${slug}`),

  createArticle: (data: {
    title: string;
    slug: string;
    excerpt?: string;
    content: string;
    cover_image?: string;
    author_id?: number;
    status?: "draft" | "published" | "archived";
    published_at?: string;
  }) => apiClient.post<{ data: Article }>("/admin/articles", data),

  updateArticle: (slug: string, data: {
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    cover_image?: string;
    author_id?: number;
    status?: "draft" | "published" | "archived";
    published_at?: string;
  }) => apiClient.put<{ data: Article }>(`/admin/articles/${slug}`, data),

  deleteArticle: (slug: string) =>
    apiClient.delete(`/admin/articles/${slug}`),

  // Users
  listUsers: (params?: { search?: string; role?: string; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<User>>("/admin/users", params),

  getUser: (id: string) =>
    apiClient.get<{ data: User }>(`/admin/users/${id}`),

  updateUser: (id: string, data: Partial<User>) =>
    apiClient.put<{ data: User }>(`/admin/users/${id}`, data),

  deleteUser: (id: string) =>
    apiClient.delete(`/admin/users/${id}`),

  changeUserRole: (id: string, role: "admin" | "editor" | "user") =>
    apiClient.put<{ data: User }>(`/admin/users/${id}/role`, { role }),

  // Dashboard stats
  getStats: () =>
    apiClient.get<{ data: {
      destinations_count: number;
      categories_count: number;
      articles_count: number;
      users_count: number;
      pending_reviews: number;
    } }>("/admin/stats"),

  // Reviews moderation
  listReviews: (params?: { status?: string; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<{
      id: string;
      user: User;
      destination: { id: string; name: string };
      rating: number;
      comment: string | null;
      status: string;
      created_at: string;
    }>>("/admin/reviews", params),

  approveReview: (id: string) =>
    apiClient.post<{ data: { id: string; status: string } }>(`/admin/reviews/${id}/approve`),

  rejectReview: (id: string) =>
    apiClient.post<{ data: { id: string; status: string } }>(`/admin/reviews/${id}/reject`),

  // AI Settings
  getAISettings: () =>
    apiClient.get<{ data: Record<string, unknown> }>("/admin/ai-settings"),

  updateAISettings: (settings: Record<string, unknown>) =>
    apiClient.put<{ data: Record<string, unknown> }>("/admin/ai-settings", settings),

  // Data Sources
  listDataSources: () =>
    apiClient.get<{ data: Array<{
      id: string;
      name: string;
      type: string;
      status: string;
      last_sync: string | null;
      records_count: number;
    }> }>("/admin/data-sources"),

  syncDataSource: (id: string) =>
    apiClient.post<{ data: { status: string } }>(`/admin/data-sources/${id}/sync`),
};

// Re-export types
export type {
  PaginatedResponse,
  User,
  Category,
  Destination,
  DestinationImage,
  Article,
} from "@/types/tourism";