# Architecture Overview

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER (Browser)                           │
└────────────────────────────────┬────────────────────────────────┘
                                 │ HTTPS
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                     NEXT.JS FRONTEND (Port 3000)                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ Public   │ │ User     │ │ Admin    │ │ Shared Components  │ │
│  │ Pages    │ │ Dashboard│ │ Panel    │ │ (UI Kit, Hooks)    │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ API Client (TanStack Query) → /api/v1/*                    │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────────────────────────────┬────────────────────────────────┘
                                 │ REST API (JSON)
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    LARAVEL BACKEND (Port 8000)                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Controllers → Form Requests → Services/Actions → Models    │ │
│  │                    ↓                                       │ │
│  │            Policies/Gates (Authorization)                  │ │
│  │                    ↓                                       │ │
│  │            API Resources (Response Format)                 │ │
│  └────────────────────────────────────────────────────────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │ Auth     │ │ Tourism  │ │ AI       │ │ Map/Geo            │ │
│  │ (Sanctum)│ │ Content  │ │ Services │ │ Services           │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────────────────┘ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Adapters: LLMProvider, MapProvider, StorageProvider        │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────────────────────────────┬────────────────────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│  PostgreSQL     │   │  Redis          │   │  File Storage   │
│  (PostGIS)      │   │  (Optional)     │   │  (Local/S3)     │
└─────────────────┘   └─────────────────┘   └─────────────────┘
         │                                       │
         ▼                                       ▼
┌─────────────────┐                   ┌─────────────────┐
│  External APIs  │                   │  External APIs  │
│  - LLM Provider │                   │  - Map Provider │
│  - Email        │                   │  - Geocoding    │
└─────────────────┘                   └─────────────────┘
```

## Frontend Architecture (Next.js App Router)

### Directory Structure
```
frontend/
├── app/
│   ├── (public)/           # Public route group
│   │   ├── page.tsx        # Home
│   │   ├── destinations/
│   │   ├── categories/
│   │   ├── map/
│   │   ├── itinerary-planner/
│   │   ├── travel-guide/
│   │   ├── about/
│   │   ├── contact/
│   │   ├── login/
│   │   └── register/
│   ├── (user)/             # Authenticated user routes
│   │   ├── account/
│   │   └── itineraries/
│   ├── (admin)/            # Admin routes (protected)
│   │   └── admin/
│   ├── api/                # API routes (if needed for SSR)
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles + CSS variables
├── components/
│   ├── ui/                 # Base UI components (Button, Input, Card, etc.)
│   ├── layout/             # Header, Footer, Sidebar
│   ├── features/           # Feature-specific components
│   │   ├── destinations/
│   │   ├── itinerary/
│   │   ├── ai-assistant/
│   │   └── map/
│   └── providers/          # Context providers (Theme, Auth, Query)
├── features/               # Feature modules (hooks, services, types)
│   ├── auth/
│   ├── destinations/
│   ├── itinerary/
│   ├── ai/
│   └── map/
├── lib/
│   ├── api/                # API client, TanStack Query setup
│   ├── utils/              # Helpers, formatters
│   └── validations/        # Zod schemas
├── hooks/                  # Shared custom hooks
├── types/                  # TypeScript types
├── public/                 # Static assets
└── tests/                  # Test files
```

### State Management
- **Server State**: TanStack Query (React Query) for API data fetching, caching, mutations
- **Client State**: React Context + useReducer for auth, UI state
- **Form State**: React Hook Form + Zod validation
- **URL State**: Next.js searchParams for filters, pagination

### Styling Approach
- **Design Tokens**: CSS Variables (defined in `globals.css`)
- **Component Library**: Ant Design 5 with custom theme
- **Custom Styles**: CSS Modules for component-scoped styles
- **Utility**: Tailwind CSS not used (per PLAN.md - CSS Modules/variables)

## Backend Architecture (Laravel 12)

### Directory Structure
```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/
│   │   │   │   ├── V1/
│   │   │   │   │   ├── Public/          # Public endpoints
│   │   │   │   │   │   ├── DestinationController.php
│   │   │   │   │   │   ├── CategoryController.php
│   │   │   │   │   │   ├── ArticleController.php
│   │   │   │   │   │   ├── MapController.php
│   │   │   │   │   │   └── AIController.php
│   │   │   │   │   ├── Auth/            # Auth endpoints
│   │   │   │   │   │   ├── AuthController.php
│   │   │   │   │   │   └── ProfileController.php
│   │   │   │   │   ├── User/            # User endpoints
│   │   │   │   │   │   ├── FavoriteController.php
│   │   │   │   │   │   ├── ItineraryController.php
│   │   │   │   │   │   └── ChatController.php
│   │   │   │   │   └── Admin/           # Admin endpoints
│   │   │   │   │       ├── CategoryController.php
│   │   │   │   │       ├── DestinationController.php
│   │   │   │   │       ├── ArticleController.php
│   │   │   │   │       ├── UserController.php
│   │   │   │   │       ├── ReviewController.php
│   │   │   │   │       └── AISettingsController.php
│   │   ├── Requests/            # Form Requests for validation
│   │   └── Resources/           # API Resources for response formatting
│   ├── Models/                  # Eloquent Models
│   ├── Policies/                # Authorization Policies
│   ├── Services/                # Business Logic Services
│   │   ├── AI/
│   │   │   ├── TravelAssistantService.php
│   │   │   ├── LLMProviderInterface.php
│   │   │   ├── Providers/
│   │   │   │   ├── MockProvider.php
│   │   │   │   ├── OpenAIProvider.php
│   │   │   │   └── GeminiProvider.php
│   │   │   ├── TourismKnowledgeRetriever.php
│   │   │   ├── ItineraryGenerator.php
│   │   │   └── BudgetEstimator.php
│   │   ├── Map/
│   │   │   ├── MapProviderInterface.php
│   │   │   ├── Providers/
│   │   │   │   ├── LeafletProvider.php
│   │   │   │   └── GoogleMapsProvider.php
│   │   │   └── RoutingService.php
│   │   ├── Storage/
│   │   │   └── StorageProviderInterface.php
│   │   └── Tourism/
│   │       ├── DestinationService.php
│   │       ├── CategoryService.php
│   │       └── ItineraryService.php
│   ├── Actions/                 # Single-action classes (optional)
│   └── Jobs/                    # Queue jobs
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
├── routes/
│   ├── api.php                  # API routes
│   ├── web.php                  # Web routes (minimal)
│   └── channels.php             # Broadcasting (if needed)
├── config/
├── tests/
│   ├── Feature/
│   └── Unit/
└── bootstrap/
```

### Key Architectural Patterns

#### 1. Layer Separation
- **Controllers**: Thin, only handle HTTP concerns
- **Form Requests**: Input validation & authorization
- **Services**: Business logic, reusable across controllers
- **Models**: Data persistence, relationships
- **Policies**: Authorization logic
- **Resources**: Response transformation
- **Adapters**: External service integration (swappable)

#### 2. API Versioning
- All API routes under `/api/v1/`
- Version in URL, not header
- Backward compatibility maintained within v1

#### 3. Response Format
```json
// Success
{
  "data": {},
  "message": "Success"
}

// Error
{
  "message": "Validation failed",
  "errors": { "field": ["Error message"] }
}
```

#### 4. Error Handling
- Custom exception handler
- Structured error responses
- No stack traces in production
- Proper HTTP status codes

#### 5. AI Architecture (Adapter Pattern)
```
TravelAssistantService
    ├── LLMProviderInterface
    │   ├── MockProvider (dev)
    │   ├── OpenAIProvider
    │   └── GeminiProvider
    ├── TourismKnowledgeRetriever (queries DB)
    ├── ItineraryGenerator (scoring + LLM)
    └── BudgetEstimator (calculates costs)
```

#### 6. Map Architecture (Adapter Pattern)
```
MapService
    ├── MapProviderInterface
    │   ├── LeafletProvider (OSM, free)
    │   └── GoogleMapsProvider
    └── RoutingService (directions)
```

## Database Design (PostgreSQL + PostGIS)

### Core Tables
- `users` - Authentication & profiles
- `user_preferences` - Travel preferences (JSON)
- `categories` - Destination categories
- `destinations` - Main content (with PostGIS geometry)
- `destination_images` - Gallery images
- `articles` - Travel guide articles
- `restaurants` - Dining (separate for different fields)
- `accommodations` - Lodging (separate for different fields)
- `favorites` - User favorites (many-to-many)
- `reviews` - User reviews
- `itineraries` - Saved itineraries
- `itinerary_days` - Days in itinerary
- `itinerary_items` - Activities per day
- `chat_sessions` - AI chat sessions
- `chat_messages` - Chat messages

### Key Indexes
- Unique: `slug` on categories, destinations, articles
- Foreign keys with proper `onDelete` behavior
- Spatial index on `destinations.location` (PostGIS)
- Composite indexes for common query patterns

## Security Architecture

### Authentication
- Laravel Sanctum SPA mode (cookies + CSRF)
- HttpOnly, Secure, SameSite=Lax cookies
- Token fallback for mobile/API clients

### Authorization
- Policies for all resource access
- Gates for global permissions
- Role-based: `admin`, `editor`, `user`

### Data Protection
- No secrets in code (env only)
- Password hashing (bcrypt/argon2)
- Input validation (Form Requests)
- SQL injection prevention (Eloquent bindings)
- XSS prevention (API Resources, frontend sanitization)
- Rate limiting (login, AI, sensitive endpoints)

### AI Safety
- System prompt injection protection
- User input treated as data, not instructions
- Whitelisted function calling only
- Response validation/sanitization
- Rate limiting per user/IP

## Development Workflow

### Local Development
```bash
# Terminal 1: Backend
cd backend && php artisan serve

# Terminal 2: Frontend
cd frontend && npm run dev

# Terminal 3: Database (Docker)
docker-compose up -d postgres
```

### Code Quality
```bash
# Frontend
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm run test        # Vitest
npm run build       # Next.js build

# Backend
./vendor/bin/pint   # PHP CS Fixer
./vendor/bin/pest   # Tests
php artisan test    # Alternative
```

### Git Workflow
- Main branch: `main`
- Feature branches: `feature/description`
- Conventional commits
- PR required for main

## Deployment Architecture

### Production
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel    │     │   VPS/      │     │  Managed    │
│  (Frontend) │────▶│  Coolify    │────▶│  PostgreSQL │
│             │     │ (Backend)   │     │  + PostGIS  │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Redis     │
                    │  (Optional) │
                    └─────────────┘
```

### Environment Variables
- Frontend: `NEXT_PUBLIC_*` only for public vars
- Backend: All secrets in `.env`, never committed
- Separate `.env.example` for each app

## Scalability Considerations

### Current MVP
- Single backend instance
- Database on same VPS or managed
- No Redis (optional)
- File storage local or S3

### Future Growth
- Horizontal scaling: Multiple backend replicas
- Redis for caching, sessions, queues
- CDN for static assets
- Read replicas for database
- Microservice extraction (AI, Map) if needed