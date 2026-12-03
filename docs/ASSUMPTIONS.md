# Assumptions & Decisions

## Environment & Infrastructure

### Database
- **Decision needed**: PostgreSQL is required per PLAN.md but not installed locally.
- **Assumption**: Use Docker for PostgreSQL in development, or install PostgreSQL locally.
- **Alternative**: Start with SQLite for initial development, migrate to PostgreSQL before Phase 2.
- **PostGIS**: Required for geographic queries. Will need PostgreSQL with PostGIS extension.

### Authentication
- **Decision needed**: Sanctum SPA mode (cookies) vs Token mode.
- **Assumption**: SPA mode with cookies for CSRF protection, since frontend and backend will be on same domain in production or configured with proper CORS.

### Map Provider
- **Decision needed**: Google Maps vs Mapbox vs OpenStreetMap (Leaflet).
- **Assumption**: Start with Leaflet + OpenStreetMap (free, no API key required for basic usage). Can swap to Google Maps/Mapbox later via adapter.

### AI Provider
- **Decision needed**: OpenAI vs Gemini vs Mock.
- **Assumption**: Start with Mock provider for development (no API key needed). Configure OpenAI/Gemini via environment variables for production.

### File Storage
- **Decision needed**: Cloudinary vs S3 vs Local storage.
- **Assumption**: Local storage for development (public disk). Cloudinary/S3 for production via environment config.

### Deployment
- **Decision needed**: Vercel for frontend, VPS/Coolify for backend.
- **Assumption**: Monorepo structure with separate frontend/backend folders. Deploy separately.

## Technical Decisions

### Monorepo Structure
- **Decision**: Use monorepo with `frontend/` and `backend/` folders as per PLAN.md section 5.4.

### Frontend Framework
- **Confirmed**: Next.js 14+ App Router, TypeScript strict, Ant Design 5, TanStack Query.

### Backend Framework
- **Confirmed**: Laravel 12, PHP 8.2+, Sanctum, Form Requests, Policies, API Resources.

### Package Managers
- **Frontend**: npm
- **Backend**: Composer

### Code Quality
- **Frontend**: ESLint, Prettier, TypeScript strict
- **Backend**: Laravel Pint (PHP CS Fixer), PHPStan/Psalm for static analysis

### Testing
- **Frontend**: Vitest + React Testing Library, Playwright for E2E
- **Backend**: Pest PHP (preferred) or PHPUnit

## Open Questions Requiring Confirmation

1. **PostgreSQL setup**: Should we install PostgreSQL locally or use Docker Compose?
2. **Sanctum mode**: SPA (cookie) or Token? Affects CORS and CSRF setup.
3. **Map provider**: Leaflet (free) vs Google Maps (requires API key, billing)?
4. **AI provider**: OpenAI vs Google Gemini vs Anthropic? Budget considerations.
5. **Image storage**: Cloudinary (free tier) vs AWS S3 vs local only?
6. **Redis**: Required for queue/cache or optional for MVP?
7. **Email service**: SMTP provider for notifications (Mailgun, SendGrid, etc.)?
8. **CI/CD**: GitHub Actions? GitLab CI? Other?

## Assumptions Made (Proceeding with These)

| Item | Assumption | Can Change Later |
|------|-----------|------------------|
| Monorepo | Yes, `frontend/` + `backend/` | Low impact |
| Database | PostgreSQL + PostGIS (via Docker) | Medium - need Docker |
| Auth | Sanctum SPA mode (cookies) | Medium - affects CORS |
| Map | Leaflet + OSM (no key) | Low - adapter pattern |
| AI | Mock provider first | Low - adapter pattern |
| Storage | Local first | Low - adapter pattern |
| Redis | Optional, skip for MVP | Low |
| Email | Skip for MVP, add later | Low |

## Phase 3 Decisions (Tourism Content)

### ESLint / React Compiler
- **Context**: Frontend uses Next.js 16 + React 19. `eslint-config-next/core-web-vitals` enables React-Compiler-only advisory rules (`react-hooks/error-boundaries`, `react-hooks/immutability`, `react-hooks/set-state-in-effect`, `react-hooks/preserve-manual-memoization`) by default, even though the React Compiler itself is **not** enabled in `next.config.ts`.
- **Decision**: Downgrade those 4 compiler-only rules to `warn` in `eslint.config.mjs` (visible, non-blocking). All correctness rules (e.g. `react-hooks/rules-of-hooks`) stay `error`. Genuine violations are fixed in code, not suppressed.
- **Impact**: `npm run lint` → 0 errors (warnings remain for advisory patterns and unused vars).

### verification_status enum
- **Decision**: Frontend `verification_status` uses `"verified" | "unverified" | "demo"` to match the backend `enum` in the `destinations` migration. The previous `"pending"` value never matched backend data and produced no label.
- **Impact**: Cards/formatters now show "Dữ liệu demo" for demo rows; unverified data is never presented as verified.

### Detail fields in API Resources
- **Decision**: `DestinationResource` / `ArticleResource` detect "detail" via `$request->route()?->getActionMethod() === 'show'` instead of route-name matching (routes were not named `api.v1.*.show`, so detail fields like `description`/`content` were never returned).
- **Impact**: Public/admin show endpoints now include detail fields; list endpoints stay lean.

### Frontend unit tests
- **Gap**: `vitest` cannot run because its peer `vite` is not installed and `npm install -D vite` hits a peer-dependency conflict (`@types/node` resolution). Frontend unit-test infra is deferred; Phase 3 logic is covered by backend feature tests.

## Phase 4 Decisions (Bản đồ / Map)

### Map provider adapter
- **Decision**: `MapProviderInterface` (`tileConfig()`, `supportsDirections()`) with `OpenStreetMapProvider` as the only adapter. OSM needs no API key, satisfying "no crash when map API key missing". Tile config is served by `GET /map/config` so the frontend never hardcodes provider URLs.
- **Impact**: Swapping to Google/Mapbox later = add a provider class + bind it; frontend unchanged.

### Marker payload shape
- **Decision**: `GET /map/destinations` returns a **flat** `DestinationMapPoint` (`latitude`, `longitude`, `category_id`, `category_name`, `category_slug`, `category_icon`, `thumbnail`, `verification_status`) to match the frontend type. The previous nested `{coordinates:{lat,lng}, category:{...}}` shape rendered every marker at `[undefined, undefined]`.
- **Impact**: Markers now render at DB coordinates; `thumbnail` = first `DestinationImage`.

### Filtering
- **Decision**: Support `category` (slug), `category_id` (CSV of IDs), `verification_status`, and `bounds=minLat,minLng,maxLat,maxLng`. Frontend category checkboxes send `category_id` CSV (previously ignored by backend).
- **Impact**: Category filter and bounds loading now actually filter.

### Directions / routing
- **Decision**: `RoutingService` reads `services.routing.provider` / `services.routing.key` (env `ROUTING_PROVIDER`, `ROUTING_API_KEY`). When unset, `GET /map/directions` returns `200` with `data:null`; OSRM adapter used when `provider=osrm`. No user geolocation is requested (acceptance: don't require location until needed).
- **Impact**: Feature is inert until a provider is configured; no key required for MVP.

### Map UI
- **Decision**: Custom `L.divIcon` colored by category; synced side list (click → `flyTo` + `openPopup`); error banner + retry + empty state fallback. Marker clustering, "near me", and offline tiles are out of PLAN.md Phase 4 scope and deferred.

## Phase 5 Decisions (AI Assistant)

### Provider abstraction
- **Decision**: `AIProviderInterface::complete($conversation, $systemPrompt, $context)`. `MockProvider` (default, no key) answers **only** from retrieved DB data and explicitly says "không tìm thấy thông tin đã xác minh" when empty. `GeminiProvider` calls the Gemini REST API. Binding chosen in `AppServiceProvider::register()` via `services.ai.provider`.
- **Impact**: No key required for local dev; swapping to Gemini/OpenAI = change env + add provider class.

### API key handling
- **Decision**: Keys live in backend config (`services.ai.gemini.key` ← `GEMINI_API_KEY`). The browser only ever calls `/api/v1/ai/chat`; no key is exposed. `AISettingsController` reports only `configured: bool`, never the key.

### Grounding & no fabricated data
- **Decision**: `DestinationRetriever` pulls published destinations/articles by keyword; the system prompt forbids inventing prices/distances/times and requires the "no verified info" fallback. MockProvider only echoes retrieved fields + `verification_status` label.
- **Impact**: Answers are traceable to DB rows; unverified/demo data is labelled as such.

### Rate limit & resilience
- **Decision**: Named limiter `ai-chat` (`Limit::perMinute(config('services.ai.rate_limit.chat_per_minute'))` by user id or IP) applied to chat + itinerary routes. Provider exceptions are caught in `ChatService` → `200` with `degraded=true` and a fallback message, so an outage never 500s the site.
- **Impact**: Returns `429` when exceeded; provider failure degrades gracefully.

### Chat persistence & authorization
- **Decision**: Guests use stateless `/ai/chat`; authenticated users use `chat-sessions` (persisted). All session reads/writes are scoped through `$request->user()->chatSessions()` so cross-user access yields `404`.
- **Impact**: History is private per user; no orphaned guest sessions.

### Frontend chat
- **Decision**: `ChatWidget` floating button + responsive panel; guests hit `/ai/chat`, auth users lazily create a session then `sendMessage`. Loading/error states shown; no canned/fake answers.

## Phase 6 Decisions (AI Itinerary Planner & Budget)

### Deterministic planner (not LLM math)
- **Decision**: `ItineraryPlanner` builds the plan from DB rows with rule-based scoring (interest↔category, budget fit, verified bonus). The LLM is **not** trusted with totals; `estimated_total` is recomputed by the backend from item costs. Unknown costs stay `null` and are counted separately (`costs_unknown_count`) — never 0.
- **Impact**: Acceptance "backend tính tổng chi phí" and "chi phí chưa biết ≠ 0" hold by construction; covered by `ItineraryPlannerTest`.

### No fabricated travel metrics
- **Decision**: `travel_distance` / `travel_duration_minutes` are emitted only when `services.routing.provider` is configured; otherwise `null` + a warning, and the UI shows "Chưa có dữ liệu tuyến đường".
- **Impact**: No invented distances/times; `meta.warnings` + `data_sources.routing` drive the UI.

### `meta` response contract
- **Decision**: `POST /itineraries/generate` returns `meta = { costs_unknown_count, warnings[], data_sources }` alongside `data`. The frontend renders warnings/data sources from `meta`, not from client-side guesses.
- **Impact**: New `ItineraryGenerateMetaTest` locks the contract the UI depends on.

### Frontend wizard & transport enum
- **Decision**: Planner is a single `<Form>` 3-step wizard; "Next" validates only the current step's fields. Dates are formatted to `YYYY-MM-DD` before the request (backend uses `createFromFormat('Y-m-d')`). Transport options are restricted to the backend enum (`motorbike,car,bus,bicycle`).
- **Impact**: Fixes the previously broken navigation, the `dayjs` date mismatch, and 422s from unsupported transport values. `generate` already persists, so the result links to the real detail/edit pages instead of re-creating a duplicate.