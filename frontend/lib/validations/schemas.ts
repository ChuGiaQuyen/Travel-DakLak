import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Tên phải có ít nhất 2 ký tự").max(100, "Tên quá dài"),
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["password_confirmation"],
  });

export const profileSchema = z.object({
  name: z.string().min(2, "Tên phải có ít nhất 2 ký tự").max(100, "Tên quá dài"),
  email: z.string().email("Email không hợp lệ"),
});

export const preferencesSchema = z.object({
  interests: z.array(z.string()).optional(),
  budget_range: z.string().optional(),
  travel_pace: z.enum(["relaxed", "balanced", "packed"]).optional(),
  preferred_transport: z.string().optional(),
});

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    password: z.string().min(8, "Mật khẩu mới phải có ít nhất 8 ký tự"),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["password_confirmation"],
  });

export const categorySchema = z.object({
  name: z.string().min(1, "Tên danh mục là bắt buộc").max(100, "Tên quá dài"),
  slug: z.string().min(1, "Slug là bắt buộc").max(100, "Slug quá dài").regex(/^[a-z0-9-]+$/, "Slug chỉ được chứa chữ thường, số và dấu gạch ngang"),
  description: z.string().optional(),
  icon: z.string().optional(),
  is_active: z.boolean().default(true),
});

export const destinationSchema = z.object({
  category_id: z.string().uuid("Danh mục không hợp lệ"),
  name: z.string().min(1, "Tên địa điểm là bắt buộc").max(200, "Tên quá dài"),
  slug: z.string().min(1, "Slug là bắt buộc").max(200, "Slug quá dài").regex(/^[a-z0-9-]+$/, "Slug chỉ được chứa chữ thường, số và dấu gạch ngang"),
  short_description: z.string().max(500, "Mô tả ngắn quá dài").optional(),
  description: z.string().optional(),
  address: z.string().max(500, "Địa chỉ quá dài").optional(),
  province_name: z.string().max(100, "Tên tỉnh quá dài").optional(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  opening_hours: z.record(z.string(), z.string()).optional().nullable(),
  ticket_price_min: z.number().min(0).optional().nullable(),
  ticket_price_max: z.number().min(0).optional().nullable(),
  estimated_visit_minutes: z.number().min(0).optional().nullable(),
  contact_phone: z.string().max(20, "Số điện thoại quá dài").optional().nullable(),
  verification_status: z.enum(["verified", "unverified", "demo"]).default("unverified"),
  source_name: z.string().max(200, "Nguồn quá dài").optional().nullable(),
  source_url: z.string().url("URL không hợp lệ").optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const articleSchema = z.object({
  title: z.string().min(1, "Tiêu đề là bắt buộc").max(200, "Tiêu đề quá dài"),
  slug: z.string().min(1, "Slug là bắt buộc").max(200, "Slug quá dài").regex(/^[a-z0-9-]+$/, "Slug chỉ được chứa chữ thường, số và dấu gạch ngang"),
  excerpt: z.string().max(500, "Tóm tắt quá dài").optional(),
  content: z.string().min(1, "Nội dung là bắt buộc"),
  cover_image: z.string().url("URL ảnh không hợp lệ").optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const reviewSchema = z.object({
  rating: z.number().min(1, "Đánh giá phải từ 1-5 sao").max(5, "Đánh giá phải từ 1-5 sao"),
  comment: z.string().max(2000, "Bình luận quá dài").optional(),
});

export const itinerarySchema = z.object({
  title: z.string().min(1, "Tiêu đề là bắt buộc").max(200, "Tiêu đề quá dài"),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày bắt đầu không hợp lệ"),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày kết thúc không hợp lệ"),
  origin: z.string().max(200, "Điểm xuất phát quá dài").optional(),
  people_count: z.number().min(1, "Số người phải ít nhất 1").max(50, "Số người quá nhiều"),
  budget: z.number().min(0, "Ngân sách không được âm").optional().nullable(),
  transport: z.string().max(100, "Phương tiện quá dài").optional(),
  preferences: z.record(z.string(), z.unknown()).optional(),
  required_destinations: z.array(z.string().uuid()).optional(),
  excluded_destinations: z.array(z.string().uuid()).optional(),
});

export const chatSchema = z.object({
  message: z.string().min(1, "Tin nhắn không được để trống").max(5000, "Tin nhắn quá dài"),
  context: z.record(z.string(), z.unknown()).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type DestinationInput = z.infer<typeof destinationSchema>;
export type ArticleInput = z.infer<typeof articleSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ItineraryInput = z.infer<typeof itinerarySchema>;
export type ChatInput = z.infer<typeof chatSchema>;