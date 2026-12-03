import { apiClient } from "./client";
import {
  Category,
  Destination,
  Article,
  PaginatedResponse,
  DestinationFilters,
  ArticleFilters,
  DestinationMapPoint,
  User,
  UserPreferences,
  Favorite,
  Review,
  Itinerary,
  ItineraryItem,
  ChatSession,
  ChatMessage,
} from "@/types/tourism";

// Categories
export const categoryApi = {
  list: (params?: { is_active?: boolean; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Category>>("/categories", params),

  get: (slug: string) =>
    apiClient.get<{ data: Category }>(`/categories/${slug}`),

  getDestinations: (slug: string, params?: DestinationFilters) =>
    apiClient.get<PaginatedResponse<Destination>>(`/categories/${slug}/destinations`, params),
};

// Destinations
export const destinationApi = {
  list: (params?: DestinationFilters) =>
    apiClient.get<PaginatedResponse<Destination>>("/destinations", params),

  get: (slug: string) =>
    apiClient.get<{ data: Destination }>(`/destinations/${slug}`),

  getMapPoints: (params?: { category_id?: string; bounds?: string }) =>
    apiClient.get<{ data: DestinationMapPoint[] }>("/map/destinations", params),

  getMapConfig: () =>
    apiClient.get<{
      data: {
        tile_url: string;
        attribution: string;
        max_zoom: number;
        supports_directions: boolean;
      };
    }>("/map/config"),

  getRelated: (slug: string, params?: { limit?: number }) =>
    apiClient.get<{ data: Destination[] }>(`/destinations/${slug}/related`, params),

  // Admin
  create: (data: Partial<Destination>) =>
    apiClient.post<{ data: Destination }>("/admin/destinations", data),

  update: (id: string, data: Partial<Destination>) =>
    apiClient.put<{ data: Destination }>(`/admin/destinations/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/admin/destinations/${id}`),

  publish: (id: string) =>
    apiClient.post<{ data: Destination }>(`/admin/destinations/${id}/publish`),

  unpublish: (id: string) =>
    apiClient.post<{ data: Destination }>(`/admin/destinations/${id}/unpublish`),

  uploadImage: (id: string, formData: FormData) =>
    apiClient.upload<{ data: { id: string; image_url: string } }>(`/admin/destinations/${id}/images`, formData),

  deleteImage: (destinationId: string, imageId: string) =>
    apiClient.delete(`/admin/destinations/${destinationId}/images/${imageId}`),

  reorderImages: (id: string, imageIds: string[]) =>
    apiClient.post<{ data: Destination }>(`/admin/destinations/${id}/images/reorder`, { image_ids: imageIds }),
};

// Articles
export const articleApi = {
  list: (params?: ArticleFilters) =>
    apiClient.get<PaginatedResponse<Article>>("/articles", params),

  get: (slug: string) =>
    apiClient.get<{ data: Article }>(`/articles/${slug}`),

  // Admin
  create: (data: Partial<Article>) =>
    apiClient.post<{ data: Article }>("/admin/articles", data),

  update: (id: string, data: Partial<Article>) =>
    apiClient.put<{ data: Article }>(`/admin/articles/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/admin/articles/${id}`),

  publish: (id: string) =>
    apiClient.post<{ data: Article }>(`/admin/articles/${id}/publish`),

  unpublish: (id: string) =>
    apiClient.post<{ data: Article }>(`/admin/articles/${id}/unpublish`),

  uploadCover: (id: string, formData: FormData) =>
    apiClient.upload<{ data: { cover_image: string } }>(`/admin/articles/${id}/cover`, formData),
};

// Categories Admin
export const adminCategoryApi = {
  list: (params?: { search?: string; is_active?: boolean; page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Category>>("/admin/categories", params),

  get: (id: string) =>
    apiClient.get<{ data: Category }>(`/admin/categories/${id}`),

  create: (data: Partial<Category>) =>
    apiClient.post<{ data: Category }>("/admin/categories", data),

  update: (id: string, data: Partial<Category>) =>
    apiClient.put<{ data: Category }>(`/admin/categories/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/admin/categories/${id}`),

  bulkAction: (action: "activate" | "deactivate" | "delete", ids: string[]) =>
    apiClient.post("/admin/categories/bulk", { action, ids }),
};

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<{ data: { user: User; token: string } }>("/auth/login", { email, password }),

  register: (name: string, email: string, password: string, password_confirmation: string) =>
    apiClient.post<{ data: { user: User; token: string } }>("/auth/register", {
      name,
      email,
      password,
      password_confirmation,
    }),

  logout: () =>
    apiClient.post("/auth/logout"),

  me: () =>
    apiClient.get<{ data: User }>("/auth/me"),

  updateProfile: (data: Partial<User>) =>
    apiClient.put<{ data: User }>("/account/profile", data),

  changePassword: (data: { current_password: string; password: string; password_confirmation: string }) =>
    apiClient.post("/account/password", data),

  updatePreferences: (preferences: Partial<UserPreferences>) =>
    apiClient.put<{ data: User }>("/account/preferences", preferences),
};

// Favorites
export const favoriteApi = {
  list: () =>
    apiClient.get<{ data: Favorite[] }>("/favorites"),

  add: (destinationId: string) =>
    apiClient.post<{ data: Favorite }>("/favorites", { destination_id: destinationId }),

  remove: (destinationId: string) =>
    apiClient.delete(`/favorites/${destinationId}`),

  check: (destinationId: string) =>
    apiClient.get<{ data: boolean }>(`/favorites/check/${destinationId}`),
};

// Reviews
export const reviewApi = {
  list: (destinationId: string, params?: { page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Review>>(`/destinations/${destinationId}/reviews`, params),

  create: (destinationId: string, data: { rating: number; comment?: string }) =>
    apiClient.post<{ data: Review }>(`/destinations/${destinationId}/reviews`, data),

  update: (reviewId: string, data: { rating?: number; comment?: string }) =>
    apiClient.put<{ data: Review }>(`/reviews/${reviewId}`, data),

  delete: (reviewId: string) =>
    apiClient.delete(`/reviews/${reviewId}`),
};

// Itineraries
export const itineraryApi = {
  list: (params?: { page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<Itinerary>>("/itineraries", params),

  get: (id: string) =>
    apiClient.get<{ data: Itinerary }>(`/itineraries/${id}`),

  create: (data: Partial<Itinerary>) =>
    apiClient.post<{ data: Itinerary }>("/itineraries", data),

  update: (id: string, data: Partial<Itinerary>) =>
    apiClient.put<{ data: Itinerary }>(`/itineraries/${id}`, data),

  delete: (id: string) =>
    apiClient.delete(`/itineraries/${id}`),

  generate: (data: {
    origin?: string;
    start_date: string;
    end_date: string;
    people_count: number;
    budget?: number;
    transport?: string;
    preferences?: Record<string, unknown>;
    required_destinations?: string[];
    excluded_destinations?: string[];
  }) =>
    apiClient.post<{ data: Itinerary; meta?: Record<string, unknown>; message: string }>(
      "/itineraries/generate",
      data
    ),

  regenerateDay: (itineraryId: string, dayNumber: number, variation?: number) =>
    apiClient.post<{ data: Itinerary }>(`/itineraries/${itineraryId}/regenerate-day`, {
      day_number: dayNumber,
      variation,
    }),

  updateItem: (
    itineraryId: string,
    itemId: string,
    data: Partial<ItineraryItem>
  ) =>
    apiClient.patch<{ data: Itinerary }>(
      `/itineraries/${itineraryId}/items/${itemId}`,
      data
    ),
};

// Chat
export const chatApi = {
  listSessions: (params?: { page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<ChatSession>>("/chat-sessions", params),

  getSession: (id: string) =>
    apiClient.get<{ data: ChatSession }>(`/chat-sessions/${id}`),

  getMessages: (sessionId: string, params?: { page?: number; per_page?: number }) =>
    apiClient.get<PaginatedResponse<ChatMessage>>(`/chat-sessions/${sessionId}/messages`, params),

  createSession: (title?: string) =>
    apiClient.post<{ data: ChatSession }>("/chat-sessions", { title }),

  sendMessage: (sessionId: string, content: string) =>
    apiClient.post<{ data: ChatMessage }>(`/chat-sessions/${sessionId}/messages`, { content }),

  deleteSession: (sessionId: string) =>
    apiClient.delete(`/chat-sessions/${sessionId}`),
};

// AI Chat
export const aiApi = {
  chat: (message: string, context?: Record<string, unknown>) =>
    apiClient.post<{ data: { response: string; sources: string[] } }>("/ai/chat", { message, context }),

  streamChat: async (message: string, context: Record<string, unknown>, onChunk: (chunk: string) => void) => {
    // This would be implemented with fetch + ReadableStream for streaming
    const response = await apiClient.post<{ data: { response: string } }>("/ai/chat", { message, context });
    return response.data.data.response;
  },
};

// Health check
export const healthApi = {
  check: () =>
    apiClient.get<{ status: string; timestamp: string; version: string }>("/health"),
};

// Re-export types for convenience
export type {
  Category,
  Destination,
  Article,
  PaginatedResponse,
  DestinationFilters,
  ArticleFilters,
  DestinationMapPoint,
  User,
  UserPreferences,
  Favorite,
  Review,
  Itinerary,
  ChatSession,
  ChatMessage,
} from "@/types/tourism";