export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  destinations_count: number | null;
  created_at: string;
  updated_at: string;
}

export interface DestinationImage {
  id: number;
  destination_id: number;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  description?: string | null;
  category: Category;
  images: DestinationImage[];
  address: string | null;
  province_name: string | null;
  coordinates: { lat: number; lng: number } | null;
  opening_hours?: string[];
  ticket_price_min?: number | null;
  ticket_price_max?: number | null;
  estimated_visit_minutes?: number | null;
  contact_phone?: string | null;
  verification_status: "verified" | "unverified" | "demo";
  source_name: string | null;
  source_url: string | null;
  verified_at: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
  related?: Destination[];
}

export interface DestinationListParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  province?: string;
  verification_status?: string;
  sort?: "relevant" | "name" | "updated_at";
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  message: string;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content?: string | null;
  cover_image: string | null;
  author: {
    id: number;
    name: string;
  } | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleListParams {
  page?: number;
  per_page?: number;
  search?: string;
}