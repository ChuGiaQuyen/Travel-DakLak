# Checklist rollback cơ bản - Đắk Lắk Travel

Tài liệu này dùng khi một bản triển khai mới gây lỗi và cần quay lại phiên bản ổn định trước đó.

## 1. Khi nào rollback

- Lỗi 500 lan toàn bộ luồng chính (trang chủ, danh sách điểm đến, chi tiết, đăng nhập).
- Migration mới làm hỏng CSDL hoặc mất dữ liệu.
- Build/frontend triển khai sai, trang trắng hoặc lỗi JS nghiêm trọng.
- Lỗi bảo mật (rò rỉ secret, auth bypass) được phát hiện sau khi deploy.

## 2. Checklist rollback (theo thứ tự)

### A. Ngừng đưa lưu lượng vào bản mới (nếu có thể)
- [ ] Tắt maintenance mode hoặc chuyển tráfico về bản cũ (load balancer / Vercel preview → production).
- [ ] Bật `APP_DEBUG=false`, tắt hiển thị lỗi chi tiết.

### B. Rollback Frontend (Vercel)
- [ ] Trở lại bản build trước đó trên Vercel (Function/Deployment → Rollback) hoặc redeploy commit cuối cùng ổn định.
- [ ] Xác minh `npm run build` của bản rollback thành công.
- [ ] Kiểm tra trang chủ, `/destinations`, `/destinations/[slug]`, `/login` load bình thường.

### C. Rollback Backend (Laravel)
- [ ] Triển khai lại mã nguồn backend của commit ổn định trước đó.
- [ ] Chạy `composer install --no-dev --optimize-autoloader`.
- [ ] Sao chép `.env` của bản ổn định (không regeneration key).
- [ ] `php artisan config:cache && php artisan route:cache && php artisan view:cache`.
- [ ] Khởi động lại PHP-FPM / web server.
- [ ] Kiểm tra endpoint health và các API công khai (`GET /destinations`, `GET /categories`).

### D. Rollback CSDL (nếu migration gây lỗi)
- [ ] KHÔNG chạy `migrate:rollback` nếu không chắc không ảnh hưởng dữ liệu.
- [ ] Thay vào đó, khôi phục CSDL từ bản sao lưu gần nhất trước khi migration lỗi (xem `docs/BACKUP_RESTORE.md`).
- [ ] Hoặc tạo branch Neon mới từ snapshot trước khi lỗi, chuyển ứng dụng kết nối tới branch đó.
- [ ] Sau khi khôi phục, chạy `php artisan migrate:status` để xác nhận trạng thái migration.

### E. Xác minh sau rollback
- [ ] Luồng chính hoạt động: xem điểm đến, tìm kiếm/lọc, chi tiết điểm đến, đăng nhập/đăng ký.
- [ ] Backend tests quan trọng pass (`php artisan test`).
- [ ] Không có secret mới rò rỉ vào Git (`.env` không commit).
- [ ] Ghi lại lý do rollback và commit hash đã quay lại vào issue/triển khai.

## 3. Sau khi rollback

- [ ] Khắc phục lỗi trên branch dev, kiểm thử kỹ.
- [ ] Triển khai lại bản sửa sau khi đã kiểm tra.
- [ ] Cập nhật tài liệu nếu quy trình triển khai thay đổi.

## 4. Liên hệ / tham chiếu

- Tạo/migration: `php artisan migrate --status`
- Backup CSDL: `docs/BACKUP_RESTORE.md`
- Triển khai: `docs/DEPLOYMENT.md`
