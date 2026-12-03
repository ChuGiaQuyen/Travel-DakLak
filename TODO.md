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

## Phase 3: Tourism Content Management ✅ (Content CRUD + Public discovery complete)
**Branch:** working tree (uncommitted) on `develop`

### Admin Dashboard (Frontend)
- [x] `/admin` - Dashboard layout (sidebar, header, breadcrumb)
- [ ] `/admin/dashboard` - Overview stats (destinations, articles, users, reviews) — *deferred (admin stats route mismatch)*
- [x] `/admin/categories` - Category management (list, search, CRUD, pagination)
- [x] `/admin/destinations` - Destination CRUD (list, create, edit, delete, images, status/verification)
- [x] `/admin/destinations/[id]/images` - Image gallery manager (upload via ImageUpload, reorder, primary, delete)
- [x] `/admin/articles` - Article management (CRUD, SEO fields, publish with published_at)
- [ ] `/admin/reviews` - Review moderation — *deferred (Phase 7)*
- [ ] `/admin/users` - User management — *deferred (Phase 7)*
- [ ] `/admin/ai-settings` - Gemini config — *deferred (Phase 5)*

### Public Pages Enhancement
- [x] Destination detail: gallery, map, related destinations (data from API)
- [x] Article detail: rich content rendering (data from API)
- [x] Map page: category filter, markers, popup with link
- [x] Search: destination/article search + category filter (real API)

### Image Upload (Neon S3)
- [x] Admin: ImageUpload component (preview, delete), wired to `/admin/images/upload`
- [x] Backend validation: image mime/size (UploadImageRequest), role-protected

### Backend (completed earlier, verified by tests)
- [x] Admin CRUD Category/Destination/Article/Image controllers
- [x] Public listing/detail with `published` scopes, search, filter, pagination
- [x] **Fixed**: `$request->validated()` on plain Request (500) in Category/Article controllers
- [x] **Fixed**: detail fields never returned (routeIs name mismatch) → detect via route action method
- [x] **Fixed**: publishing article without date now sets `published_at = now()`

### Tests (NEW)
- [x] Factories: Category/Destination/Article
- [x] Feature tests: AdminCategory/AdminDestination/AdminArticle/PublicDestination/PublicArticle/PublicCategory/ImageUpload
- [x] Coverage: role protection (403/401), published-only visibility, search/filter, detail+related, price validation, image upload validation
- [x] Result: **49 passed (137 assertions)**

### Tooling / Lint
- [x] Fixed genuine `react-hooks/rules-of-hooks` bug (`invalidateQueries` → `useInvalidateQueries`)
- [x] Removed `no-explicit-any` in itinerary-planner
- [x] Downgraded React-Compiler-only advisory rules to `warn` (React Compiler disabled) — documented in eslint.config.mjs
- [x] Aligned `verification_status` to backend enum (`demo`, not `pending`) across types/cards/formatters
- [ ] Frontend unit tests (Vitest) — *blocked: `vite` peer-dep conflict; backend tests cover Phase 3 logic*

---

## Phase 4: AI Travel Assistant 🤖 ✅ (PLAN.md Phase 5 — AI Assistant complete)

> Note: TODO.md numbering differs from PLAN.md. This section = **PLAN.md Phase 5 (AI Assistant)**.

### Backend (✅ Done)
- [x] Provider abstraction — `AIProviderInterface` + `MockProvider` (no key) + `GeminiProvider` (key via backend env)
- [x] API key via backend env only — `config/services.php` `ai.*` (`AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT`); never sent to browser
- [x] System prompt + grounded context — `ChatService::systemPrompt()` (JSON data, "no verified info" rule)
- [x] Retriever — `DestinationRetriever` (published destinations + articles, keyword match)
- [x] Chat endpoint — `AIController@chat` (guest, ephemeral) + `ChatController` (auth, persisted)
- [x] Persist chat session/message — `ChatController@store/sendMessage` write `chat_sessions`/`chat_messages`
- [x] Rate limit — `throttle:ai-chat` (config `services.ai.rate_limit.chat_per_minute`, default 10/min)
- [x] Error handling / timeout / retry — `GeminiProvider` `Http::timeout()->retry(2,...)`; `ChatService` catches → graceful fallback (`degraded=true`)
- [x] Authorization — sessions scoped via `chatSessions()` (`findOrFail` → 404 for other users)

### Frontend (✅ Done)
- [x] `ChatWidget` — floating button + responsive panel, loading/error states, grounded answers (no fake data)
- [x] Guest vs auth flow — guests use `/ai/chat`; auth users use persisted `chat-sessions`
- [x] Mounted globally in `Providers.tsx`

### Deferred (not in PLAN.md Phase 5 scope)
- [ ] Chat history sidebar (list/rename/delete sessions) — UI only; backend endpoints exist
- [ ] Itinerary generator UI — belongs to PLAN.md Phase 6
- [ ] Natural language search box / voice input — belongs to PLAN.md Phase 6
- [ ] Context-aware suggestions (per page) — enhancement

### Phase 5 verification
- [x] Backend: `AIChatTest` (6), `AISettingsTest` (2) — full suite 66 passed (211 assertions)
- [x] Pint clean; frontend lint 0 errors; typecheck pass; build 17 routes
- [ ] Frontend unit tests (Vitest) — *blocked: `vite` peer-dep conflict*

---

## Phase 5: User Features ❤️ ✅ (Core features complete)

### Favorites / Wishlist
- [x] Heart icon on destination cards (toggle, optimistic update)
- [x] `/favorites` page (grid view, filters, notes per item)
- [ ] Share wishlist (public link, QR code) — *deferred (Phase 7)*

### Trip Planning (Itineraries)
- [x] `/itineraries` - List user's itineraries
- [x] `/itineraries/[id]` - View mode (timeline, budget summary, actions, edit/delete)
- [x] `/itineraries/[id]/edit` - Edit mode (form, day editor, item editor, destination picker modal)
- [ ] `/itineraries/create` - Dedicated create page — *can use edit page for now*
- [ ] AI-assisted: "Plan 3 days in Buon Ma Thuot for couple" — *deferred (Phase 6)*

### Reviews & Ratings
- [ ] Write review modal (rating, text, images, visit date) — *deferred (Phase 7)*
- [ ] Review list on destination (filter, sort, helpful votes) — *deferred (Phase 7)*
- [ ] Owner/editor reply to reviews — *deferred (Phase 7)*

### Profile & Preferences
- [x] Edit profile (avatar, bio, social links)
- [x] Travel preferences (style, budget, companions, interests)
- [x] Notification settings (email, push, frequency)
- [ ] Data export / Account deletion — *deferred (Phase 7)*

---

## Phase 6: AI Itinerary Planner & Budget 🤖🗺️ ✅ (PLAN.md Phase 6 complete)

> Note: TODO.md numbering differs from PLAN.md. This section = **PLAN.md Phase 6 (AI Itinerary Planner và Budget)**.
> Backend planner + tests were already in place; this phase completed the **frontend** (was a raw-JSON placeholder with a broken wizard).

### Backend (✅ Done, verified by tests)
- [x] `ItineraryPlanner` service — deterministic, DB-grounded scoring (interests/budget/verified), required/excluded constraints, pace-based items/day
- [x] `ItineraryController@generate` — validates input, persists itinerary + days + items in a transaction, backend-computed `estimated_total`
- [x] Unknown costs kept `null` + counted (`costs_unknown_count`), never treated as 0
- [x] No `travel_distance`/`travel_duration` emitted without a routing provider
- [x] `regenerate-day` (variation rotation) + `updateItem` (swap destination) with total recalculation, ownership-scoped (404 for other users)
- [x] `meta` contract: `warnings` (no-budget / unknown-cost / no-routing), `data_sources`, `costs_unknown_count`

### Frontend (✅ Done)
- [x] `/itinerary-planner` — single-form 3-step wizard with working Next/Prev + per-step validation (was broken: submit button in a separate form, never advanced)
- [x] Dates formatted to `YYYY-MM-DD` before generate (was sending `dayjs` → backend `createFromFormat('Y-m-d')` failed)
- [x] Transport options aligned to backend enum (`motorbike,car,bus,bicycle`) — removed `rental_car`/`flight` that caused 422
- [x] Removed broken duplicate "Lưu lịch trình" (generate already persists) → result links to real detail/edit pages
- [x] `ItineraryResult` component — structured day-by-day view: summary tiles, unknown-cost + data-source warnings, per-item time/cost + `known/estimated/unknown` badge, "Chưa có dữ liệu tuyến đường" when no routing (no fake distances)

### Tests (NEW)
- [x] `ItineraryGenerateMetaTest` (2) — asserts `meta` contract (warnings/data_sources/costs_unknown_count) consumed by the new UI; routing warning present/absent by provider config
- [x] Result: full backend suite **76 passed (258 assertions)**; frontend lint 0 errors, typecheck pass, build 17 routes

### Deferred (not in PLAN.md Phase 6 scope)
- [ ] Favorites / profile / itinerary management polish — *tracked under Phase 5 / Phase 7*
- [ ] Frontend unit tests (Vitest) — *blocked: `vite` peer-dep conflict; backend feature tests cover Phase 6 logic*

---

## Phase 6: Map & Location 🗺️ ✅ (PLAN.md Phase 4 — Bản đồ complete)

> Note: TODO.md numbering differs from PLAN.md. This section = **PLAN.md Phase 4 (Bản đồ)**.

### Interactive Map
- [x] Leaflet + OpenStreetMap (free tiles) — tile config served from `GET /map/config`
- [ ] Marker clustering (Leaflet.markercluster) — *deferred, not in PLAN.md Phase 4 scope*
- [x] Category filter (checkboxes: nature, culture, food, adventure) — `category_id` CSV + `category` slug
- [x] Bounds-based loading (fetch markers in viewport) — `bounds=minLat,minLng,maxLat,maxLng`
- [x] Custom markers by category (icons, colors) — `L.divIcon` colored by category
- [x] Popup: name, thumbnail, rating, link to detail — name, category, short_description, detail link
- [x] Map provider adapter — `MapProviderInterface` + `OpenStreetMapProvider`
- [x] Đồng bộ danh sách và map — side list click → flyTo + openPopup
- [x] Fallback list nếu map lỗi — error banner + retry + empty state

### Location Features
- [ ] "Near me" (geolocation + radius search) — *not in PLAN.md Phase 4 scope*
- [x] Directions (OSRM) — `GET /map/directions`, returns `data:null` when no provider configured
- [ ] Offline map tiles (PWA cache for mobile) — *not in PLAN.md Phase 4 scope*

### Phase 4 verification
- [x] Backend: `MapMarkersTest`, `MapConfigTest`, `MapRoutingTest` (9 tests) — full suite 58 passed
- [x] Pint clean; frontend lint 0 errors; typecheck pass; build 17 routes
- [x] No map API key required (OSM); no crash when routing provider absent (returns null)
- [ ] Frontend unit tests (Vitest) — *blocked: `vite` peer-dep conflict*

---

## Phase 7: Hoàn thiện sản phẩm ✅ (PLAN.md Phase 7)

> Note: Maps to PLAN.md Phase 7 (Hoàn thiện sản phẩm). Completed items below.

### Reviews & Ratings (Cơ bản + Moderation)
- [x] Backend: `reviews()` relationship on Destination model
- [x] Backend: `StoreReviewRequest` FormRequest (rating 1-5, comment max 2000)
- [x] Backend: `ReviewResource` API resource
- [x] Backend: `User\ReviewController` — store, index, update, destroy with policy authorization
- [x] Backend: Routes `GET/POST /destinations/{slug}/reviews`, `PUT/DELETE /reviews/{id}`
- [x] Backend: ReviewPolicy already registered in AuthServiceProvider
- [x] Backend: `UserReviewTest` (11 tests) — create, list, update, delete, ownership, validation
- [x] Frontend: Review section on DestinationDetail — average rating, star breakdown, review list
- [x] Frontend: Review modal — create/edit review with Ant Design Rate + TextArea
- [x] Frontend: Ownership check — users can only edit/delete their own reviews
- [x] Frontend: Pending status — reviews show "chờ duyệt" message after submission

### SEO Metadata & Sitemap/robots
- [x] Frontend: `app/sitemap.ts` — dynamic sitemap with destinations, categories, articles
- [x] Frontend: `app/robots.txt` — allows all, points to sitemap
- [x] Frontend: Dynamic metadata on destination/article pages (already existed)
- [x] Frontend: Open Graph per destination in `generateMetadata`

### Error Pages
- [x] Frontend: `app/not-found.tsx` — 404 page with navigation to home/destinations
- [x] Frontend: `app/error.tsx` — global 500 error boundary with retry

### Loading/Empty States
- [x] Frontend: Destination detail skeleton, review list loading/empty states

### Security / Performance / Accessibility review (Phase 7 completion)
- [x] Backend: `config/cors.php` — `allowed_origins` đọc từ env `CORS_ALLOWED_ORIGINS` (hỗ trợ production domain, không hardcode)
- [x] Backend: `AppServiceProvider::boot()` — rate limiter `auth-login` (10/phút/IP), `auth-register` (5/phút/IP), `itinerary-generate` (5/phút/user or IP)
- [x] Backend: `routes/api.php` — áp dụng `throttle:auth-login`, `throttle:auth-register`, `throttle:itinerary-generate`
- [x] Frontend: `next.config.ts` + `Card.module.css` + `page.tsx` + `DestinationList.tsx` — `<Image fill />` từ next/image thay `` thô (lazy load, image optimization)
- [x] Frontend: Accessibility — alt text ảnh, `aria-label` favorite button, semantic HTML qua Ant Design components

---

## Phase 7b: Performance & Polish ⚡ (Technical optimization — deferred)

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

> Đã bổ sung tài liệu triển khai, sao lưu/khôi phục, rollback checklist và CI workflow. Các bước deploy thực tế (Vercel/backend host) cần tài khoản credential của người dùng, do đó chưa thực hiện cutover.

### CI/CD
- [x] GitHub Actions: lint, typecheck, test, build (`.github/workflows/ci.yml`)
- [ ] Frontend deploy: Vercel (preview + production) — *chưa thực hiện, cần tài khoản Vercel*
- [ ] Backend deploy: Laravel Vapor / Railway / Fly.io — *chưa thực hiện, cần tài khoản hosting*
- [x] Database migrations on deploy (Neon branch strategy) — *xem docs/DEPLOYMENT.md*
- [x] Environment variables management — *xem backend/.env.example + docs/DEPLOYMENT.md*

### Monitoring
- [ ] Error tracking (Sentry) — *deferred*
- [ ] Performance monitoring (Vercel Analytics / Laravel Telescope) — *deferred*
- [ ] Uptime monitoring (UptimeRobot / Better Uptime) — *deferred*
- [ ] Log aggregation (Neon logs + Laravel log channels) — *deferred*

### Documentation
- [x] API docs (Swagger/OpenAPI - l5-swagger đã cấu hình ở backend)
- [ ] Component Storybook — *future*
- [x] Developer onboarding guide — *README.md*
- [x] Deployment runbook — *docs/DEPLOYMENT.md, docs/ROLLBACK.md, docs/BACKUP_RESTORE.md*