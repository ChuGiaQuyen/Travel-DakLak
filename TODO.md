# TODO - Đắk Lắk Travel

## Phase 0: Khảo sát và chuẩn bị ✅
- [x] Kiểm tra repository hiện tại
- [x] Xác định monorepo structure (frontend/ + backend/)
- [x] Kiểm tra môi trường: Node v24.16.0, npm 11.17.0, PHP 8.4.4, Composer 2.8.6
- [x] PostgreSQL: CHƯA CÀI ĐẶT - cần Docker hoặc cài local
- [x] Docker: KHÔNG CÓ - cần cài đặt hoặc dùng SQLite tạm
- [x] Tạo docs/ASSUMPTIONS.md
- [x] Tạo docs/ARCHITECTURE.md
- [x] Tạo TODO.md
- [ ] Viết architecture overview (đã làm trong ARCHITECTURE.md)

**Quyết định cần xác nhận:**
- [ ] PostgreSQL setup: Docker Compose vs cài local
- [ ] Sanctum mode: SPA (cookie) vs Token
- [ ] Map provider: Leaflet/OSM (free) vs Google Maps (API key)
- [ ] AI provider: OpenAI vs Gemini vs Mock only
- [ ] Image storage: Local vs Cloudinary vs S3
- [ ] Redis: Cần cho MVP không?
- [ ] Email service: Cần cho MVP không?

---

## Phase 1: Foundation và UI System ⏳
- [ ] Khởi tạo frontend (Next.js 14+ App Router, TypeScript strict)
- [ ] Khởi tạo backend (Laravel 12)
- [ ] Cấu hình Ant Design 5 theme
- [ ] Tạo design tokens (CSS variables)
- [ ] Tạo layout public/admin
- [ ] Header, footer, responsive navigation
- [ ] UI Components: Button, Input, Card, Modal, Toast, Skeleton, Empty State
- [ ] Cấu hình ESLint, Prettier, TypeScript strict
- [ ] Cấu hình Laravel Pint, Pest PHP
- [ ] Tạo health check API
- [ ] Chạy lint, type-check, test, build

**Acceptance Criteria:**
- [ ] Frontend chạy tại localhost:3000
- [ ] Backend chạy tại localhost:8000
- [ ] Build thành công cả hai
- [ ] Layout responsive desktop/tablet/mobile
- [ ] Không lỗi console nghiêm trọng

---

## Phase 2: Database, Authentication & Authorization
- [ ] Tạo migrations (users, categories, destinations, etc.)
- [ ] Tạo relationships & foreign keys
- [ ] Tạo seeders/factories cho dữ liệu demo
- [ ] Cấu hình Sanctum (SPA mode)
- [ ] Register/Login/Logout/Me API
- [ ] Profile/Preferences API
- [ ] Role & Policies (admin, editor, user)
- [ ] Route protection (frontend + backend)
- [ ] Test ownership & permission

**Acceptance Criteria:**
- [ ] Migration chạy từ database trống
- [ ] User đăng ký/đăng nhập được
- [ ] User không truy cập dữ liệu người khác
- [ ] Admin/editor/user có quyền đúng
- [ ] Validation & error response nhất quán

---

## Phase 3: Tourism Content
- [ ] CRUD Category (Admin)
- [ ] CRUD Destination (Admin)
- [ ] Upload ảnh (Local storage first)
- [ ] Public destination listing
- [ ] Search/Filter/Pagination
- [ ] Destination detail page
- [ ] Related destinations
- [ ] Articles/Cẩm nang cơ bản
- [ ] Admin content management
- [ ] Verification status & source metadata

**Acceptance Criteria:**
- [ ] Admin tạo/sửa/publish/unpublish nội dung
- [ ] Public chỉ thấy nội dung published
- [ ] Search/filter hoạt động thật
- [ ] Trang chi tiết hiển thị dữ liệu từ API
- [ ] Không có giá/rating giả

---

## Phase 4: Bản đồ
- [ ] Tạo Map Provider Adapter
- [ ] Hiển thị marker từ API
- [ ] Popup chi tiết
- [ ] Filter theo category
- [ ] Đồng bộ danh sách và map
- [ ] Directions (nếu có provider)
- [ ] Fallback list nếu map lỗi

**Acceptance Criteria:**
- [ ] Marker đúng tọa độ database
- [ ] Không crash khi thiếu map API key
- [ ] Không yêu cầu vị trí user khi chưa cần

---

## Phase 5: AI Assistant
- [ ] Tạo Provider Abstraction (LLMProviderInterface)
- [ ] Cấu hình API key qua backend env
- [ ] Tạo System Prompt & Response Schema
- [ ] Tourism Knowledge Retriever
- [ ] Chat Endpoint
- [ ] Lưu Chat Session/Message
- [ ] Rate Limit
- [ ] Error Handling, Timeout, Retry
- [ ] UI Chat Responsive
- [ ] Mock Provider cho local dev

**Acceptance Criteria:**
- [ ] User hỏi về dữ liệu web → trả lời grounded
- [ ] Thiếu dữ liệu → AI nói rõ chưa xác minh
- [ ] API key không xuất hiện browser
- [ ] Có giới hạn request
- [ ] Lỗi provider không làm hỏng web
- [ ] Lịch sử chat phân quyền đúng

---

## Phase 6: AI Itinerary Planner & Budget
- [ ] Form nhập yêu cầu chuyến đi
- [ ] Validation ngày, số người, ngân sách
- [ ] Candidate Destination Retrieval
- [ ] Scoring (sở thích/ngân sách/khoảng cách)
- [ ] Tạo Itinerary có cấu trúc
- [ ] Backend tính tổng chi phí
- [ ] Hiển thị Itinerary theo ngày
- [ ] Chỉnh sửa, thay địa điểm, regenerate 1 ngày
- [ ] Save Itinerary
- [ ] Hiển thị nguồn & độ tin cậy

**Acceptance Criteria:**
- [ ] Tạo được lịch trình từ input hợp lệ
- [ ] Tổng chi phí backend tính lại
- [ ] Chi phí chưa biết ≠ 0
- [ ] Không giả lập khoảng cách nếu không có routing
- [ ] User lưu/sửa/xem lại lịch trình
- [ ] AI không làm mất ràng buộc user

---

## Phase 7: Hoàn thiện sản phẩm
- [ ] Favorites
- [ ] Reviews cơ bản & moderation
- [ ] Travel Guide
- [ ] SEO Metadata
- [ ] Sitemap/Robots
- [ ] Email flow (nếu có config)
- [ ] Error Pages
- [ ] Loading/Empty States
- [ ] Accessibility Review
- [ ] Performance Review
- [ ] Security Review

**Acceptance Criteria:**
- [ ] Các luồng chính hoàn chỉnh
- [ ] Không link/nút chết
- [ ] Responsive mobile/tablet/desktop
- [ ] SEO metadata hợp lý
- [ ] Lỗi nghiêm trọng đã xử lý

---

## Phase 8: Testing & Deployment
- [ ] Unit Tests
- [ ] Backend Feature/API Tests
- [ ] Frontend Component Tests
- [ ] E2E Tests (Critical Flows)
- [ ] Test Authorization
- [ ] Test AI Timeout/Rate Limit/Fallback
- [ ] Test Migration & Seed
- [ ] Production Build
- [ ] Cấu hình Environment Production
- [ ] HTTPS, CORS, Backup, Logging
- [ ] Smoke Test sau Deploy

**Acceptance Criteria:**
- [ ] Build production thành công
- [ ] Test quan trọng pass
- [ ] Không secret trong Git
- [ ] Database backup/restore có hướng dẫn
- [ ] Có README triển khai
- [ ] Có checklist rollback cơ bản

---

## Notes
- Phase 0 hoàn thành: 2026-12-01
- Phase hiện tại: Phase 1 (chờ xác nhận quyết định)
- Không chuyển phase mới nếu phase hiện tại chưa đạt acceptance criteria