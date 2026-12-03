# Sao lưu và khôi phục cơ sở dữ liệu - Đắk Lắk Travel

CSDL của dự án chạy trên PostgreSQL (Neon serverless). Tài liệu này mô tả cách sao lưu và khôi phục dữ liệu.

## 1. Sao lưu tự động của Neon

Neon cung cấp:
- **Snapshot tự động**: theo lịch sử mặc định (history retention, ví dụ 7 ngày cho kế hoạch phát triển), cho phép khôi phục về thời điểm trong quá khứ (point-in-time restore).
- **Branch**: mỗi branch là một bản sao đầy đủ dữ liệu tại thời điểm tạo. Tạo branch trước khi thực hiện thay đổi cấu trúc để có thể quay lại nếu cần.

Lịch sử và lịch sao lưu tuỳ gói dịch vụ Neon. Kiểm tra tại Neon Console → Project → Branches → Snapshot schedule.

## 2. Sao lưu thủ công bằng pg_dump

Neon cung cấp chuỗi kết nối PostgreSQL chuẩn, nên có thể dùng `pg_dump` từ máy local hoặc máy chủ có kết nối mạng tới Neon.

Lấy chuỗi kết nối (DATABASE_URL) từ `backend/.env` hoặc Neon Console → Connection string.

### Sao lưu toàn bộ CSDL
```bash
pg_dump "$DATABASE_URL" > daklak_travel_backup_$(date +%F).sql
```

### Sao lưu chỉ schema (không dữ liệu)
```bash
pg_dump --schema-only "$DATABASE_URL" > schema_only_$(date +%F).sql
```

### Sao lưu dữ liệu selected tables (ví dụ users, destinations, categories)
```bash
pg_dump --data-only --table=users --table=destinations --table=categories "$DATABASE_URL" > data_subset_$(date +%F).sql
```

Lưu tệp sao lưu vào nơi an toàn (được mã hóa, không chứa secret). Không commit tệp `.sql` chứa dữ liệu người dùng vào Git.

## 3. Khôi phục

### Khôi phục từ tệp pg_dump
```bash
psql "$DATABASE_URL" < daklak_travel_backup_YYYY-MM-DD.sql
```

Lưu ý: nếu CSDL đích đã có dữ liệu, `pg_dump`/`psql` có thể gây trùng khóa khóa chính. Tốt nhất khôi phục vào CSDL trống hoặc branch mới.

### Khôi phục qua Neon branch (khuyên dùng)

1. Tạo branch mới từ snapshot/历史 thời điểm cần khôi phục qua Neon Console hoặc API.
2. Kiểm tra dữ liệu trên branch mới.
3. Khi chắc chắn, đặt branch mới làm default hoặc chuyển ứng dụng kết nối tới branch mới (`Neon set_default_branch` / cập nhật `DATABASE_URL`).
4. Hoặc dùng `pg_dump` từ branch khôi phục → import vào branch production.

## 4. Khôi phục migration (rollback cấu trúc)

Laravel không khuyên dùng `migrate:rollback` ở production khi dữ liệu quan trọng. Thay vào đó:

- Tạo migration mới để sửa dữ liệu/cấu trúc một cách có thể theo dõi.
- Nếu cần hoàn tác migration vừa áp dụng, chạy `php artisan migrate:rollback` (chỉ khi chắc chắn không ảnh hưởng dữ liệu sản xuất).

## 5. Checklist sao lưu

- [ ] Bật snapshot tự động trên branch production (Neon Console).
- [ ] Lên lịch sao lưu thủ công (`pg_dump`) định kỳ (ví dụ hằng tuần).
- [ ] Kiểm tra tệp sao lưu có thể khôi phục thành công trên branch thử nghiệm ít nhất 1 lần/tháng.
- [ ] Không lưu secret, API key, mật khẩu người dùng vào tệp sao lưu hoặc Git.
- [ ] Lưu bản sao lưu ở vị trí khác với hệ thống chính (off-site/bucket riêng).

## 6. Khôi phục toàn hệ thống (khẩn cấp)

1. Tạo branch Neon mới từ snapshot gần nhất trước sự cố.
2. Cập nhật `DATABASE_URL` của backend để kết nối branch mới (hoặc set_default_branch).
3. Triển khai lại backend, chạy `php artisan config:cache`.
4. Kiểm tra frontend có gọi đúng API backend mới.
5. Xác minh dữ liệu người dùng, destination, itinerary đã khôi phục đúng.
