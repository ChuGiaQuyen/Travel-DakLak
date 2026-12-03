export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  destinations_count: number;
  created_at: string;
  updated_at: string;
}

export interface DestinationImage {
  id: string;
  destination_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

export interface Destination {
  id: string;
  category_id: string;
  category?: Category;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  address: string | null;
  province_name: string | null;
  latitude: number | null;
  longitude: number | null;
  opening_hours: Record<string, string> | null;
  ticket_price_min: number | null;
  ticket_price_max: number | null;
  estimated_visit_minutes: number | null;
  contact_phone: string | null;
  verification_status: "verified" | "unverified" | "demo";
  source_name: string | null;
  source_url: string | null;
  verified_at: string | null;
  status: "draft" | "published" | "archived";
  images: DestinationImage[];
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  thumbnail_url: string | null;
  author_id: string;
  author?: User;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  read_time_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: "admin" | "editor" | "user";
  email_verified_at: string | null;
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

export interface Favorite {
  user_id: string;
  destination_id: string;
  destination?: Destination;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  user?: User;
  destination_id: string;
  destination?: Destination;
  rating: number;
  comment: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface Itinerary {
  id: string;
  user_id: string | null;
  title: string;
  start_date: string;
  end_date: string;
  origin: string | null;
  people_count: number;
  budget: number | null;
  transport: string | null;
  preferences: Record<string, unknown> | null;
  estimated_total: number | null;
  status: "draft" | "generated" | "saved" | "archived";
  days: ItineraryDay[];
  created_at: string;
  updated_at: string;
}

export interface ItineraryDay {
  id: string;
  itinerary_id: string;
  day_number: number;
  date: string;
  notes: string | null;
  items: ItineraryItem[];
}

export interface ItineraryItem {
  id: string;
  itinerary_day_id: string;
  destination_id: string | null;
  destination?: Destination;
  title: string;
  description: string | null;
  start_time: string | null;
  end_time: string | null;
  estimated_cost: number | null;
  cost_type: "known" | "estimated" | "unknown";
  sort_order: number;
  travel_distance: number | null;
  travel_duration_minutes: number | null;
}

export interface ChatSession {
  id: string;
  user_id: string | null;
  title: string;
  context: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  chat_session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface DestinationFilters {
  search?: string;
  category_id?: string;
  category_slug?: string;
  province?: string;
  min_price?: number;
  max_price?: number;
  verification_status?: "verified" | "unverified" | "demo";
  sort_by?: "name" | "created_at" | "updated_at" | "popularity";
  sort_order?: "asc" | "desc";
  page?: number;
  per_page?: number;
}

export interface ArticleFilters {
  search?: string;
  status?: "draft" | "published" | "archived";
  page?: number;
  per_page?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
}

export interface DestinationMapPoint {
  id: string;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  category_id: string;
  category_name: string;
  category_slug: string;
  category_icon: string | null;
  short_description: string | null;
  thumbnail: string | null;
  verification_status: "verified" | "unverified" | "demo";
}