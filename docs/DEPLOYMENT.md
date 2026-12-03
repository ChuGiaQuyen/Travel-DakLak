# Hướng dẫn triển khai (Deployment) - Đắk Lắk Travel

## 1. Kiến trúc sản xuất

| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Frontend | Next.js 16 (App Router) | Triển khai trên Vercel |
| Backend | Laravel 12 + PHP 8.4 | Triển khai trên VPS / Coolify / Railway |
| CSDL | PostgreSQL (Neon serverless) | Branch production, pooled endpoint nếu cần |
| Lưu tệp | Neon Object Storage (S3-compatible) | Bucket `uploads`, không cần AWS tài khoản riêng |
| Trợ lý AI | Google Gemini | API key chỉ nằm ở backend `.env`, không gửi về trình duyệt |
| Bản đồ | Leaflet + OpenStreetMap | Miễn phí, không cần API key cho MVP |
| Xác thực | Laravel Sanctum (token) | API-first, cookie không dùng cho SPA cross-origin |

## 2. Biến môi trường

### Backend (`backend/.env`) — KHÔNG commit

Sao chép `backend/.env.example` → `backend/.env`, điền giá trị thực. Các biến nhạy cảm chỉ được lưu ở đây, không được gửi vào source code và không được commit.

Nhóm biến bắt buộc:

- `APP_NAME`, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`
- `APP_KEY` (sinh bằng `php artisan key:generate`)
- `DB_CONNECTION=pgsql`, `DB_URL` / `NEON_DATABASE_URL` (chuỗi kết nối Neon, có password)
- `SESSION_DRIVER=database`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`
- `FILESYSTEM_DISK=s3`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET=uploads`, `AWS_ENDPOINT`, `AWS_URL` (Neon Object Storage)
- `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT` (chỉ backend)
- `MAP_PROVIDER=leaflet`, `MAPS_API_KEY=` (trống cho OSM)
- `SANCTUM_STATEFUL_DOMAINS`, `FRONTEND_URL`
- `MAIL_MAILER=log` (MVP, chưa gửi mail thật)

### Frontend (`.env.local` local / Biến môi trường Vercel) — Chỉ `NEXT_PUBLIC_*`

- `NEXT_PUBLIC_API_BASE_URL` (ví dụ `https://api.daklak-travel.vn/api/v1`)
- `NEXT_PUBLIC_MAP_PROVIDER=leaflet`
- `NEXT_PUBLIC_MAPS_KEY=` (trống)

Quy tắc bảo mật: GEMINI_API_KEY, DB password, AWS secret key **không được** xuất hiện ở frontend và **không được commit** vào Git.

## 3. Triển khai Backend

1. Clone repository, vào thư mục `backend/`.
2. `composer install --no-dev --optimize-autoloader`
3. Sao chép `backend/.env.example` → `backend/.env`, điền giá trị thực (không commit).
4. `php artisan key:generate`
5. `php artisan migrate --force` (áp dụng migration lên CSDL production)
6. Tối ưu production:
   - `php artisan config:cache`
   - `php artisan route:cache`
   - `php artisan view:cache`
7. Nếu dùng queue: khởi tạo worker (`php artisan queue:work --tries=3`).
8. Cấu hình web server (Nginx/Apache + PHP-FPM) trỏ đến thư mục `backend/public`, bật HTTPS.
9. CORS: cho phép origin của frontend (xem `config/cors.php` / middleware).

## 4. Triển khai Frontend (Vercel)

1. Kết nối repository với Vercel (import project).
2. Framework preset: Next.js.
3. Build command: `npm run build` (chạy trong thư mục `frontend/`).
4. Output directory: `.next` (mặc định của Next.js).
5. Cài biến môi trường `NEXT_PUBLIC_*` trong bảng cài đặt Vercel (không bị commit).
6. Sau build, Vercel cung cấp domain frontend; cập nhật `SANCTUM_STATEFUL_DOMAINS` và CORS ở backend nếu cần.
7. Kiểm tra trang `/api` health check (nếu có) và trang chủ load được.

## 5. Cơ sở dữ liệu (Neon)

- Tạo branch `production` từ branch mặc định.
- Lấy pooled connection string (`...-pooler.neon.tech`) nếu ứng dụng chạy nhiều bản sao.
- Chạy `php artisan migrate --force` trên production branch.
- Backup: bật snapshot tự động của Neon; có thể dùng `pg_dump` khi cần xuất dữ liệu thủ công.
- Không lưu secret/ API key vào CSDL dạng plain text.

## 6. Bảo mật sản xuất

- `APP_DEBUG=false`, không hiển thị stack trace cho người dùng cuối.
- Không hardcode secret, mật khẩu, token, URL môi trường trong source code.
- Mọi endpoint quản trị (`/admin/*`) yêu cầu authentication + authorization (Sanctum + Policy/Role).
- Rate limit đã cấu hình cho `/auth/login`, `/auth/register`, `/ai/chat`, `/ai/itineraries/generate`.
- Không để lộ dữ liệu nội bộ (SQL, secret) trong response lỗi.
- Upload ảnh chỉ cho phép MIME/hình ảnh, không cho file thực thi (xem `UploadImageRequest`).

## 7. Checklist trước khi cutover

- [ ] Backend `composer install --no-dev` thành công
- [ ] Migration chạy từ CSDL trống / production branch không lỗi
- [ ] `config:cache`, `route:cache` không lỗi
- [ ] Frontend `npm run build` thành công, không lỗi TypeScript nghiêm trọng
- [ ] Không có secret trong Git (`git ls-files | grep -i '.env'` chỉ trả về `.env.example`)
- [ ] Backend tests và frontend lint/typecheck pass
- [ ] CORS cho phép đúng origin frontend
- [ ] HTTPS bật ở cả frontend và backend
