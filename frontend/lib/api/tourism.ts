import { publicApi } from "./client";
import type {
  Category,
  Destination,
  DestinationListParams,
  Article,
  ArticleListParams,
  PaginatedResponse,
} from "@/types/tourism";

export type {
  Category,
  Destination,
  DestinationListParams,
  Article,
  ArticleListParams,
  PaginatedResponse,
};

export const tourismApi = {
  // Categories
  getCategories: () => publicApi.get<{ data: Category[]; message: string }>("/categories"),
  getCategory: (slug: string) => publicApi.get<{ data: Category; message: string }>(`/categories/${slug}`),
  getCategoryDestinations: (slug: string, params?: DestinationListParams) =>
    publicApi.get<PaginatedResponse<Destination>>(`/categories/${slug}/destinations`, { params }),

  // Destinations
  getDestinations: (params?: DestinationListParams) =>
    publicApi.get<PaginatedResponse<Destination>>("/destinations", { params }),
  getDestination: (slug: string) =>
    publicApi.get<{ data: Destination; related: Destination[]; message: string }>(`/destinations/${slug}`),

  // Articles
  getArticles: (params?: ArticleListParams) =>
    publicApi.get<PaginatedResponse<Article>>("/articles", { params }),
  getArticle: (slug: string) =>
    publicApi.get<{ data: Article; message: string }>(`/articles/${slug}`),

  // Map
  getMapDestinations: () =>
    publicApi.get<{ data: Destination[]; message: string }>("/map/destinations"),
};