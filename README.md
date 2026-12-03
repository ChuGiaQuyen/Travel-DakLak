# Travel-DakLak

Website du lịch thông minh tỉnh Đắk Lắk, tích hợp trợ lý AI và lập lịch trình cá nhân hóa.

## Giới thiệu sản phẩm

- **Tên sản phẩm:** Đắk Lắk Travel
- **Thông điệp:** Khám phá đại ngàn -- Chạm đến bản sắc
- **Ngôn ngữ:** Tiếng Việt | **Múi giờ:** Asia/Ho_Chi_Minh | **Tiền tệ:** VND
- **Đối tượng:** Khách du lịch tự túc, nhóm bạn/gia đình, quản trị viên và biên tập viên nội dung.

## Chức năng chính (MVP)

- Trang chủ, danh sách điểm đến, tìm kiếm & lọc, chi tiết điểm đến.
- Khám phá theo danh mục, bản đồ các địa điểm (Leaflet + OpenStreetMap).
- Đăng ký / đăng nhập / đăng xuất, hồ sơ và sở thích du khách.
- Lưu địa điểm yêu thích, tạo và quản lý lịch trình.
- Trợ lý AI chat có nền tảng dữ liệu website (không bịa địa điểm/giá).
- AI tạo lịch trình dựa trên ngân sách và sở thích (tính toán chi phí ở backend).
- Trang quản trị: CRUD danh mục, điểm đến, bài viết, ảnh, đánh giá, người dùng.
- Giao diện responsive (desktop, tablet, mobile).

## Công nghệ

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript strict, Ant Design 5, TanStack Query, Leaflet.
- **Backend:** Laravel 12, PHP 8.4, Sanctum (token), Spatie Laravel Permission, Pest PHP.
- **CSDL:** PostgreSQL (Neon serverless).
- **Lưu tệp:** Neon Object Storage (S3-compatible), bucket `uploads`.
- **AI:** Google Gemini (API key chỉ ở backend env).
- **Bản đồ:** Leaflet + OpenStreetMap (miễn phí, không cần API key cho MVP).

## Cấu trúc repository

```
frontend/   # Next.js App Router
backend/    # Laravel 12 REST API
docs/       # Tài liệu kiến trúc, giả định, triển khai, sao lưu, rollback
plan.md     # Yêu cầu sản phẩm và kế hoạch phase
TODO.md     # Theo dõi tiến độ triển khai theo phase
```

## Cách chạy local

### Yêu cầu
- Node v24+, npm
- PHP 8.4+, Composer
- Truy cập CSDL PostgreSQL (Neon) — đã cấu hình qua `.env`

### Backend
```bash
cd backend
composer install
cp .env.example .env   # điền giá trị thực (DATABASE_URL, GEMINI_API_KEY, AWS_* ...)
php artisan key:generate
php artisan migrate --force
php artisan serve      # http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local  # nếu có template; set NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
npm run dev                 # http://localhost:3000
```

### Kiểm tra chất lượng
```bash
# Backend
cd backend
php artisan test          # Pest tests

# Frontend
cd frontend
npm run lint              # ESLint (mục tiêu: 0 lỗi)
npm run typecheck         # tsc --noEmit
npm run build             # next build (production build)
```

## Biến môi trường

- `backend/.env.example`: mẫu biến backend (chỉ placeholder, không chứa secret thật).
- `backend/.env`: biến thực, **không commit**.
- Frontend chỉ sử dụng biến có tiền tố `NEXT_PUBLIC_*`; không đặt LLM API key/DB password ở frontend.

## Triển khai & vận hành

Xem `docs/DEPLOYMENT.md` (hướng dẫn triển khai frontend/backend/Neon, biến môi trường, bảo mật).
Xem `docs/BACKUP_RESTORE.md` (sao lưu và khôi phục CSDL).
Xem `docs/ROLLBACK.md` (checklist rollback khi bản triển khai gây lỗi).

## Tài liệu kỹ thuật

- `docs/ARCHITECTURE.md`: tổng quan kiến trúc.
- `docs/ASSUMPTIONS.md`: giả định và quyết định kỹ thuật.
- `plan.md`: yêu cầu sản phẩm (PRD) và kế hoạch theo phase.
- `TODO.md`: tiến độ từng phase.

## Trạng thái theo Phase (xem TODO.md)

- Phase 0 (Khảo sát): ✅
- Phase 1 (Foundation & UI): ✅
- Phase 2 (Backend Auth, DB & Models): ✅
- Phase 3 (Nội dung du lịch): ✅
- Phase 4 (Bản đồ / PLAN.md Phase 4): ✅
- Phase 5 (Trợ lý AI / PLAN.md Phase 5): ✅
- Phase 6 (Lịch trình AI & ngân sách / PLAN.md Phase 6): ✅
- Phase 7 (Hoàn thiện sản phẩm / PLAN.md Phase 7): ✅
- Phase 8 (Deploy & Monitoring): docs triển khai, sao lưu, rollback và CI đã bổ sung (xem TODO.md)

## Giấy phép

Trong nội bộ dự án.
