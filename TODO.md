# TODO - Đắk Lắk Travel

## Phase 0: Khảo sát và chuẩn bị ✅
- [x] Kiểm tra repository hiện tại
- [x] Xác định monorepo structure (frontend/ + backend/)
- [x] Kiểm tra môi trường: Node v24.16.0, npm 11.17.0, PHP 8.4.4, Composer 2.8.6
- [x] PostgreSQL: **NEON (ĐÃ KẾT NỐI)** - Project: Travel-DakLak (delicate-surf-93151565)
- [x] Docker: **KHÔNG CẦN** - dùng Neon serverless
- [x] Tạo docs/ASSUMPTIONS.md
- [x] Tạo docs/ARCHITECTURE.md
- [x] Tạo TODO.md
- [x] Viết architecture overview (đã làm trong ARCHITECTURE.md)

**Quyết định cần xác nhận:**
- [x] PostgreSQL setup: **Neon serverless** (xong)
- [x] Sanctum mode: **Token** (API-first)
- [x] Map provider: **Leaflet + OpenStreetMap** (free, no API key)
- [x] AI provider: **Google Gemini** (key: `***REDACTED***` - stored in .env)
- [x] Image storage: **Neon Object Storage (S3-compatible)** - bucket `uploads` ✅
- [x] Redis: **Không cần** cho MVP
- [x] Email service: **Không cần** cho MVP

---

## Phase 1: Foundation và UI System ✅
**Branch:** `feature/phase-1-frontend-ui` → merged to `develop` (commit 3f18801)

### Frontend Setup
- [x] Khởi tạo Next.js 14+ App Router + TypeScript strict mode
- [x] Cài đặt Ant Design 5, TanStack Query, Zustand, Leaflet, react-leaflet
- [x] Cấu hình ESLint (Airbnb/Next.js), Prettier, Husky, lint-staged
- [x] Cấu hình Tailwind CSS (nếu dùng) + Ant Design theme token
- [x] Setup path aliases (@/components, @/lib, @/hooks, @/types)
- [x] Tạo `.env.local` template cho frontend

### Layout & Navigation
- [x] Tạo `RootLayout` với `ThemeProvider`, `QueryClientProvider`, `AuthProvider`
- [x] Header: Logo, Navigation (Trang chủ, Điểm đến, Bài viết, Đăng nhập/Đăng ký)
- [x] Footer: Thông tin liên hệ, Social links, Bản quyền
- [x] Responsive: Mobile drawer menu, Tablet/Desktop horizontal nav
- [x] Dark/Light mode toggle (lưu localStorage, sync với Ant Design)

### UI Component Library (`/components/ui/`)
- [x] Button, Card, Modal, Form, Input, Select, Typography
- [x] Avatar, Badge, Tag, Alert, Spin, Skeleton, Divider
- [x] Image (with lazy load, error fallback), Carousel
- [x] Table (sortable, pagination), Pagination, Breadcrumb
- [x] Rate, Comment, Tabs, Steps, Timeline, Descriptions
- [x] MapContainer (Leaflet wrapper với marker, popup, cluster)
- [x] ChatWidget (AI assistant floating button + modal)

### Providers & Utilities
- [x] `ThemeProvider`: Ant Design ConfigProvider + CSS variables
- [x] `AuthProvider`: Zustand store + TanStack Query auth hooks
- [x] `apiClient`: Axios instance với interceptors (attach token, refresh, 401 redirect)
- [x] React Query hooks: `useAuth`, `useDestinations`, `useCategories`, `useArticles`, `useAIChat`
- [x] Utility functions: `cn()` (clsx), `formatDate`, `truncate`, `getImageUrl`
- [x] TypeScript types: User, Destination, Category, Article, ChatMessage, APIResponse

### Pages (Public)
- [x] `/` - Home: Hero, Featured Destinations, Latest Articles, CTA
- [x] `/destinations` - Danh sách điểm đến (filter, search, pagination)
- [x] `/destinations/[slug]` - Chi tiết điểm đến (gallery, map, reviews, nearby)
- [x] `/articles` - Danh sách bài viết (filter category, search)
- [x] `/articles/[slug]` - Chi tiết bài viết (rich content, related articles)
- [x] `/map` - Bản đồ tương tác (marker clustering, filter category)
- [x] `/login`, `/register` - Auth pages với form validation
- [x] `/profile` - User profile (protected route)

---

## Phase 2: Backend Auth, Database & Models ✅
**Branch:** `feature/phase-2-backend-auth-db` → merged to `develop`

### Laravel Setup
- [x] Laravel 12 + PHP 8.4 + Composer
- [x] Neon PostgreSQL connection via `DATABASE_URL` (serverless)
- [x] S3-compatible filesystem config cho Neon Object Storage
- [x] Sanctum token-based auth (API-first)
- [x] Spatie Laravel Permission (roles: admin, editor, user)
- [x] Pest PHP test setup

### Database (19 Migrations)
- [x] Users, Cache, Jobs, Personal Access Tokens
- [x] Spatie Permission tables (roles, permissions, model_has_*)
- [x] Categories (hierarchical, slug, icon, color, sort_order)
- [x] Destinations (geo JSON, address, contact, rating, status)
- [x] Destination Images (S3 keys, caption, alt, sort_order, is_primary)
- [x] Articles (rich content, SEO, published_at, status)
- [x] Favorites (user + destination polymorphic)
- [x] Chat Sessions & Messages (AI conversation history)
- [x] Itineraries, Itinerary Days, Itinerary Items (trip planning)
- [x] Restaurants, Accommodations (POI near destinations)
- [x] User Preferences (theme, language, notifications, travel_style)
- [x] Reviews (rating, content, images, verified_visit)

### Models (14 Eloquent) + Relationships
- [x] User, Category, Destination, DestinationImage, Article
- [x] Favorite, ChatSession, ChatMessage
- [x] Itinerary, ItineraryDay, ItineraryItem
- [x] Restaurant, Accommodation, Review, UserPreference

### API Resources (Consistent JSON)
- [x] UserResource, CategoryResource, DestinationResource
- [x] DestinationImageResource, ArticleResource
- [x] ChatSessionResource, ChatMessageResource
- [x] FavoriteResource, ItineraryResource, ItineraryDayResource
- [x] ItineraryItemResource, UserResource

### Form Requests (Validation)
- [x] LoginRequest, RegisterRequest
- [x] UpdateProfileRequest, UpdatePreferencesRequest
- [x] UploadImageRequest

### Policies (Authorization)
- [x] UserPolicy, CategoryPolicy, DestinationPolicy
- [x] ArticlePolicy, ChatSessionPolicy
- [x] FavoritePolicy, ItineraryPolicy, ReviewPolicy

### Controllers (API v1)
**Admin:**
- [x] DashboardController (stats)
- [x] CategoryController (CRUD + reorder)
- [x] DestinationController (CRUD + images)
- [x] ArticleController (CRUD + publish/unpublish)
- [x] ImageController (upload to Neon S3, delete)
- [x] ReviewController (moderate)
- [x] UserController (list, roles, ban/unban)
- [x] AISettingsController (Gemini config)

**Public:**
- [x] CategoryController (tree, list)
- [x] DestinationController (list, show, nearby, search)
- [x] ArticleController (list, show, related)
- [x] MapController (markers, bounds, clustering)
- [x] AIController (chat, suggest itinerary, search)

**User (Authenticated):**
- [x] AuthController (login, register, logout, me, refresh)
- [x] ProfileController (update, avatar, preferences)
- [x] FavoriteController (toggle, list, check)
- [x] ChatController (sessions, messages, AI streaming)
- [x] ItineraryController (CRUD, days, items, share)

### Routes
- [x] `routes/api.php` với versioning `v1/`
- [x] Admin routes: `admin.*` middleware (auth:sanctum, role:admin|editor)
- [x] User routes: `user.*` middleware (auth:sanctum)
- [x] Public routes: `public.*` (no auth)

### Seeders (Demo Data)
- [x] RolePermissionSeeder (roles + permissions)
- [x] DemoUserSeeder (admin, editor, user accounts)
- [x] CategorySeeder (hierarchical categories)
- [x] DestinationSeeder (10+ destinations with images)
- [x] ArticleSeeder (travel guides, tips)

---

## Phase 3: Tourism Content Management 🚧 (Backend ready, Frontend pending)

### Admin Dashboard (Frontend)
- [ ] `/admin` - Dashboard layout (sidebar, header, breadcrumb)
- [ ] `/admin/dashboard` - Overview stats (destinations, articles, users, reviews)
- [ ] `/admin/categories` - Category management (tree view, CRUD, drag-drop reorder)
- [ ] `/admin/destinations` - Destination CRUD (list, create, edit, delete, bulk actions)
- [ ] `/admin/destinations/[id]/images` - Image gallery manager (upload, reorder, primary, delete)
- [ ] `/admin/articles` - Article management (rich editor, SEO, publish schedule)
- [ ] `/admin/reviews` - Review moderation (approve, reject, reply)
- [ ] `/admin/users` - User management (roles, ban, impersonate)
- [ ] `/admin/ai-settings` - Gemini config (model, temperature, system prompt)

### Public Pages Enhancement
- [ ] Destination detail: Image gallery (lightbox), Map tab, Reviews tab, Nearby POIs
- [ ] Article detail: Rich content rendering, Table of contents, Reading time, Share buttons
- [ ] Map page: Full-screen map, Category filter, Cluster markers, Popup with link
- [ ] Search: Global search (destinations, articles, categories) with autocomplete

### Image Upload (Neon S3)
- [ ] Admin: Drag-drop multi-upload, progress, preview, delete
- [ ] Public: User review image upload (if allowed)
- [ ] Automatic: WebP conversion, thumbnail generation, CDN URLs

---

## Phase 4: AI Travel Assistant 🤖 (In Progress)

### Backend (✅ Done)
- [x] `AIController@chat` - Streaming chat completion
- [x] `AIController@suggestItinerary` - Generate multi-day itinerary
- [x] `AIController@search` - Natural language destination search
- [x] `AISettingsController` - Admin config for Gemini
- [x] ChatSession & ChatMessage models (history, context)
- [x] Prompt engineering: system prompt với context Đắk Lắk

### Frontend (🚧 Pending)
- [ ] `ChatWidget` component (floating button, modal, streaming response)
- [ ] Chat history sidebar (previous sessions, rename, delete)
- [ ] Itinerary generator UI (form → AI → editable result → save)
- [ ] Natural language search box (voice input optional)
- [ ] Context-aware suggestions (based on current page)

---

## Phase 5: User Features ❤️

### Favorites / Wishlist
- [ ] Heart icon on destination cards (toggle, optimistic update)
- [ ] `/favorites` page (grid view, filters, notes per item)
- [ ] Share wishlist (public link, QR code)

### Trip Planning (Itineraries)
- [ ] `/itineraries` - List user's itineraries
- [ ] `/itineraries/create` - Visual builder (drag-drop days/items)
- [ ] `/itineraries/[id]` - View mode (timeline, map, export PDF)
- [ ] `/itineraries/[id]/edit` - Edit mode
- [ ] AI-assisted: "Plan 3 days in Buon Ma Thuot for couple"

### Reviews & Ratings
- [ ] Write review modal (rating, text, images, visit date)
- [ ] Review list on destination (filter, sort, helpful votes)
- [ ] Owner/editor reply to reviews

### Profile & Preferences
- [ ] Edit profile (avatar, bio, social links)
- [ ] Travel preferences (style, budget, companions, interests)
- [ ] Notification settings (email, push, frequency)
- [ ] Data export / Account deletion

---

## Phase 6: Map & Location 🗺️

### Interactive Map
- [ ] Leaflet + OpenStreetMap (free tiles)
- [ ] Marker clustering (Leaflet.markercluster)
- [ ] Category filter (checkboxes: nature, culture, food, adventure)
- [ ] Bounds-based loading (fetch markers in viewport)
- [ ] Custom markers by category (icons, colors)
- [ ] Popup: name, thumbnail, rating, link to detail

### Location Features
- [ ] "Near me" (geolocation + radius search)
- [ ] Directions (OpenRouteService or OSRM - free)
- [ ] Offline map tiles (PWA cache for mobile)

---

## Phase 7: Performance & Polish ⚡

### Frontend Optimization
- [ ] Next.js Image optimization (Neon S3 domains)
- [ ] Code splitting (dynamic imports for heavy pages)
- [ ] Prefetching (Link prefetch, router.prefetch)
- [ ] Caching strategy (TanStack Query staleTime, cacheTime)
- [ ] Bundle analysis (next-bundle-analyzer)
- [ ] Lighthouse CI (performance, accessibility, SEO)

### Backend Optimization
- [ ] Query optimization (eager loading, indexes)
- [ ] Response caching (Redis - future)
- [ ] API rate limiting (Sanctum + throttle middleware)
- [ ] Database connection pooling (Neon pooler)

### PWA & Mobile
- [ ] Web App Manifest (icons, theme color, shortcuts)
- [ ] Service Worker (Workbox - offline, cache strategies)
- [ ] Push notifications (VAPID keys, FCM - future)
- [ ] Install prompt (beforeinstallprompt)

### Accessibility (WCAG 2.1 AA)
- [ ] Semantic HTML, ARIA labels
- [ ] Keyboard navigation (focus trap, skip links)
- [ ] Color contrast (Ant Design tokens)
- [ ] Screen reader testing (NVDA, VoiceOver)
- [ ] Alt text for all images

---

## Phase 8: Deploy & Monitoring 🚀

### CI/CD
- [ ] GitHub Actions: lint, typecheck, test, build
- [ ] Frontend deploy: Vercel (preview + production)
- [ ] Backend deploy: Laravel Vapor / Railway / Fly.io
- [ ] Database migrations on deploy (Neon branch strategy)
- [ ] Environment variables management

### Monitoring
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring (Vercel Analytics / Laravel Telescope)
- [ ] Uptime monitoring (UptimeRobot / Better Uptime)
- [ ] Log aggregation (Neon logs + Laravel log channels)

### Documentation
- [ ] API docs (Swagger/OpenAPI - l5-swagger configured)
- [ ] Component Storybook (future)
- [ ] Developer onboarding guide
- [ ] Deployment runbook