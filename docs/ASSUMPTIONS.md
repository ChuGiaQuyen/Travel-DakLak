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