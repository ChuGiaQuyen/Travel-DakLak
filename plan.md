# PLAN.md --- ĐẮK LẮK TRAVEL

## Kế hoạch xây dựng website du lịch thông minh tích hợp trợ lý AI

> **Mục đích:** Đây là tài liệu yêu cầu sản phẩm, kiến trúc kỹ thuật và
> kế hoạch triển khai dành cho Kilo Code. Hãy đọc toàn bộ file trước khi
> sửa code. Triển khai theo từng phase, không cố xây tất cả trong một
> lần.
>
> **Tên sản phẩm:** Đắk Lắk Travel\
> **Thông điệp:** Khám phá đại ngàn -- Chạm đến bản sắc\
> **Ngôn ngữ mặc định:** Tiếng Việt\
> **Múi giờ:** `Asia/Ho_Chi_Minh`\
> **Đơn vị tiền tệ:** VND\
> **Phong cách:** Du lịch thiên nhiên cao cấp, hiện đại, giàu bản sắc
> Tây Nguyên; thân thiện, dễ sử dụng, ưu tiên hình ảnh đẹp và nội dung
> đáng tin cậy.

------------------------------------------------------------------------

# 1. Hướng dẫn dành cho Kilo Code

## 1.1. Vai trò

Bạn là một nhóm phát triển sản phẩm gồm: - Product analyst: phân tích
yêu cầu và luồng nghiệp vụ. - UI/UX designer: thiết kế trải nghiệm và
giao diện nhất quán. - Senior frontend developer: xây dựng frontend
Next.js. - Senior backend developer: xây dựng REST API bằng Laravel. -
Database designer: thiết kế PostgreSQL. - AI engineer: tích hợp trợ lý
du lịch và lập lịch trình. - QA engineer: kiểm thử chức năng, bảo mật và
responsive.

## 1.2. Quy tắc bắt buộc

1.  **Kiểm tra repository trước khi làm:** đọc cấu trúc thư mục,
    package, framework, code hiện tại, README, `.env.example`,
    migrations và các thay đổi chưa commit.
2.  Nếu repository đã có code, phải tái sử dụng và cải thiện cấu trúc
    hiện tại. Không tự ý xóa hoặc viết lại dự án.
3.  Không tự ý thay đổi framework, major version hoặc thư viện cốt lõi
    nếu chưa có lý do và chưa ghi lại quyết định.
4.  Trước khi code, lập kế hoạch file sẽ tạo/sửa và nêu các giả định còn
    thiếu.
5.  Làm theo từng phase trong tài liệu. Sau mỗi phase phải chạy lint,
    type-check, test và build phù hợp.
6.  Không đánh dấu một chức năng là hoàn thành nếu chỉ có giao diện giả.
    Các nút, form, bộ lọc và luồng nghiệp vụ phải hoạt động.
7.  Không tạo dữ liệu giả rồi trình bày như dữ liệu thực. Seed data phải
    được đánh dấu là dữ liệu demo.
8.  Không hardcode API key, mật khẩu, token, URL môi trường hoặc thông
    tin nhạy cảm trong source code.
9.  Tất cả dữ liệu đầu vào phải được validate ở backend. Frontend
    validation chỉ nhằm cải thiện trải nghiệm.
10. Mọi endpoint quản trị phải có authentication, authorization và kiểm
    tra quyền ở server.
11. Không để lộ stack trace, SQL, secret hoặc thông tin nội bộ trong
    response production.
12. Ưu tiên code dễ đọc, module rõ ràng, component có trách nhiệm đơn
    nhất; tránh over-engineering.
13. Nếu thiếu API key của dịch vụ bên ngoài, tạo adapter/interface và
    chế độ mock/demo rõ ràng; không làm ứng dụng crash.
14. Nếu yêu cầu mơ hồ, ghi giả định vào `docs/ASSUMPTIONS.md` và chọn
    giải pháp đơn giản, an toàn.
15. Cập nhật `TODO.md` và tài liệu liên quan sau mỗi phase.

## 1.3. Quy trình làm việc

Thực hiện lần lượt: - **Plan:** khảo sát codebase, xác định kiến trúc,
tạo checklist. - **Design:** xác định route, component, database, API
contract. - **Implement:** code theo vertical slice nhỏ, frontend và
backend kết nối thật. - **Verify:** chạy test, lint, type-check, build;
sửa lỗi phát sinh. - **Document:** cập nhật README, `.env.example`, API
docs và TODO.

Không triển khai Phase 2 nếu Phase 1 chưa có build thành công và các
luồng nền tảng đã được kiểm thử.

------------------------------------------------------------------------

# 2. Tổng quan sản phẩm

## 2.1. Mục tiêu

Xây dựng nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk, cho phép du
khách: - Khám phá điểm đến, văn hóa, ẩm thực, lưu trú và hoạt động. -
Tìm kiếm, lọc và xem địa điểm trên bản đồ. - Tạo lịch trình cá nhân hóa
bằng AI theo thời gian, sở thích, phương tiện và ngân sách. - Điều chỉnh
lịch trình bằng hội thoại tự nhiên. - Theo dõi ngân sách dự kiến và chi
phí từng hoạt động. - Lưu địa điểm yêu thích, lưu lịch trình và xem lại
lịch sử trò chuyện. - Nhận thông tin hỗ trợ du lịch và các tình huống
cần trợ giúp.

Website phải có giao diện quản trị để quản lý nội dung, dữ liệu địa
điểm, người dùng và cấu hình AI.

## 2.2. Đối tượng người dùng

1.  Khách du lịch tự túc.
2.  Nhóm bạn và gia đình.
3.  Người lần đầu đến Đắk Lắk.
4.  Khách quan tâm thiên nhiên, văn hóa, ẩm thực và trải nghiệm địa
    phương.
5.  Quản trị viên và biên tập viên nội dung du lịch.

## 2.3. Nguyên tắc nội dung địa lý

-   Phạm vi nội dung phải theo địa giới hành chính hiện hành tại thời
    điểm triển khai.
-   Có thể lưu thêm thông tin địa danh lịch sử như "Phú Yên cũ" hoặc
    "Đắk Lắk cũ" để hỗ trợ tìm kiếm và giải thích cho du khách.
-   Không mặc định mọi địa điểm thuộc tỉnh Đắk Lắk hiện tại đều nằm ở
    khu vực Tây Nguyên.
-   Địa chỉ, tọa độ, giờ hoạt động, giá vé, số điện thoại và tình trạng
    hoạt động phải có nguồn hoặc trạng thái xác minh.
-   Dữ liệu chưa xác minh phải hiển thị nhãn "Thông tin tham khảo" hoặc
    "Đang cập nhật".

## 2.4. Phạm vi MVP

### Bắt buộc

-   Trang chủ.
-   Danh sách điểm đến, tìm kiếm và lọc.
-   Trang chi tiết điểm đến.
-   Trang khám phá theo danh mục.
-   Bản đồ các địa điểm.
-   Đăng ký, đăng nhập, đăng xuất.
-   Hồ sơ và sở thích du khách.
-   Lưu địa điểm yêu thích.
-   Tạo lịch trình thủ công.
-   AI chatbot cơ bản có ngữ cảnh du lịch.
-   AI tạo lịch trình dựa trên ngân sách và sở thích.
-   Lưu, xem, sửa và xóa lịch trình.
-   Trang quản trị CRUD địa điểm và danh mục.
-   Responsive desktop, tablet, mobile.

### Để sau MVP

-   Thanh toán và đặt phòng trực tuyến.
-   Đặt tour, đặt vé và đồng bộ nhà cung cấp.
-   Đánh giá có xác minh giao dịch.
-   Ứng dụng mobile native.
-   Theo dõi GPS liên tục.
-   Gợi ý dựa trên machine learning chuyên sâu.
-   Tích hợp nhiều nhà cung cấp bản đồ/thời tiết cùng lúc.

------------------------------------------------------------------------

# 3. Thiết kế trải nghiệm và nhận diện

## 3.1. Định hướng giao diện

Phong cách "Modern Nature Travel": - Sang trọng vừa phải, gần gũi thiên
nhiên. - Hình ảnh phong cảnh chất lượng cao, bố cục editorial. - Khoảng
trắng rộng, typography dễ đọc. - Card có bo góc vừa phải, bóng đổ nhẹ. -
Animation tinh tế, không lạm dụng hiệu ứng. - Nội dung và CTA rõ ràng;
tránh giao diện dashboard khô cứng ở khu vực dành cho khách du lịch.

## 3.2. Design tokens

Dùng CSS variables hoặc theme tokens tập trung, không rải màu trực tiếp
khắp component.

  Token              Giá trị
  ------------------ -----------
  Primary / Forest   `#173F35`
  Primary hover      `#245747`
  Sage               `#A8B88A`
  Coffee             `#D6A66A`
  Cream background   `#F5F1E8`
  Surface            `#FFFFFF`
  Text primary       `#1F2924`
  Text secondary     `#68736C`
  Border             `#E5E8E2`
  Error              `#C0392B`
  Success            `#287A50`

Typography: - Ưu tiên Be Vietnam Pro hoặc font hỗ trợ tiếng Việt tốt. -
Body text 14--16px; line-height thoáng. - Heading có phân cấp rõ ràng. -
Không dùng quá nhiều font weight hoặc font family.

## 3.3. Thành phần dùng chung

-   Header responsive, navigation và mobile menu.
-   Footer có thông tin liên hệ, liên kết hữu ích.
-   Search bar có autocomplete.
-   Destination card.
-   Category chip.
-   Rating/review summary (chỉ hiển thị khi có dữ liệu).
-   Price indicator (chỉ hiển thị khi có dữ liệu).
-   Breadcrumb.
-   Pagination hoặc load more.
-   Empty state, loading skeleton, error state.
-   Toast/notification.
-   Confirm dialog.
-   Floating AI assistant button.
-   Form field có label, validation message và trạng thái disabled.
-   Map marker và destination popup.

## 3.4. Sitemap và routes

### Public

-   `/` --- Trang chủ.
-   `/destinations` --- Khám phá điểm đến.
-   `/destinations/[slug]` --- Chi tiết điểm đến.
-   `/categories/[slug]` --- Điểm đến theo danh mục.
-   `/map` --- Bản đồ du lịch.
-   `/itinerary-planner` --- Tạo lịch trình AI.
-   `/itineraries/[id]` --- Chi tiết lịch trình.
-   `/travel-guide` --- Cẩm nang du lịch.
-   `/travel-guide/[slug]` --- Bài viết.
-   `/about` --- Giới thiệu.
-   `/contact` --- Liên hệ.
-   `/login`, `/register`, `/forgot-password`.

### User

-   `/account/profile` --- Hồ sơ.
-   `/account/preferences` --- Sở thích.
-   `/account/favorites` --- Địa điểm yêu thích.
-   `/account/itineraries` --- Lịch trình đã lưu.
-   `/account/chat-history` --- Lịch sử AI.

### Admin

-   `/admin` --- Dashboard.
-   `/admin/destinations` --- Quản lý địa điểm.
-   `/admin/categories` --- Quản lý danh mục.
-   `/admin/articles` --- Quản lý bài viết.
-   `/admin/users` --- Quản lý người dùng.
-   `/admin/reviews` --- Kiểm duyệt đánh giá.
-   `/admin/ai-settings` --- Cấu hình AI.
-   `/admin/data-sources` --- Nguồn dữ liệu và trạng thái xác minh.

Admin route phải được bảo vệ ở cả frontend và backend. Frontend route
guard không thay thế authorization của API.

------------------------------------------------------------------------

# 4. Chức năng chi tiết

## 4.1. Trang chủ

Các section: 1. Hero lớn với ảnh/video thiên nhiên và CTA "Khám phá Đắk
Lắk". 2. Search điểm đến. 3. Khối AI planner: "Bạn muốn chuyến đi như
thế nào?". 4. Điểm đến nổi bật. 5. Khám phá theo trải nghiệm: thiên
nhiên, văn hóa, ẩm thực, nghỉ dưỡng. 6. Lịch trình gợi ý. 7. Trải nghiệm
văn hóa địa phương. 8. Ẩm thực đặc trưng. 9. Bài viết/cẩm nang. 10.
Footer.

Yêu cầu: - Ảnh phải có fallback và alt text. - Không dùng ảnh không có
quyền sử dụng hoặc ảnh placeholder bị vỡ. - CTA phải điều hướng đến chức
năng thật. - Không đưa rating, giá vé hoặc số lượng khách giả lên giao
diện.

## 4.2. Khám phá điểm đến

Bộ lọc: - Từ khóa. - Danh mục. - Khu vực/địa phương. - Loại hình trải
nghiệm. - Khoảng giá nếu có dữ liệu. - Phù hợp gia đình/trẻ em (chỉ khi
được biên tập xác minh). - Sắp xếp: liên quan, tên, mới cập nhật.

Mỗi card: - Ảnh đại diện. - Tên điểm đến. - Danh mục. - Địa chỉ ngắn. -
Mô tả ngắn. - Giá vé hoặc "Chưa có thông tin" nếu chưa xác minh. - Nút
xem chi tiết và lưu yêu thích.

Phải hỗ trợ loading, empty, error và pagination.

## 4.3. Chi tiết điểm đến

Nội dung: - Gallery. - Tên, slug, danh mục. - Mô tả ngắn và nội dung chi
tiết. - Địa chỉ và tọa độ. - Giờ hoạt động, giá vé, thông tin liên hệ
nếu đã xác minh. - Thời lượng tham quan gợi ý (đánh dấu là ước tính). -
Tiện ích và lưu ý. - Bản đồ. - Địa điểm lân cận. - Bài viết liên quan. -
CTA "Thêm vào lịch trình". - CTA "Hỏi AI về địa điểm này".

## 4.4. Tài khoản và cá nhân hóa

Sở thích có thể gồm: - Thiên nhiên. - Văn hóa/lịch sử. - Ẩm thực. - Cà
phê. - Nghỉ dưỡng. - Phiêu lưu/trekking. - Du lịch gia đình. - Du lịch
tiết kiệm. - Du lịch chậm.

Thông tin chuyến đi: - Số người lớn/trẻ em (nếu cần). - Phương tiện. -
Ngân sách thường dùng. - Tốc độ di chuyển: thư thả/cân bằng/dày đặc. -
Hạn chế hoặc nhu cầu đặc biệt do người dùng tự nguyện cung cấp.

Chỉ lưu dữ liệu cần thiết. Cho phép người dùng chỉnh sửa và xóa thông
tin cá nhân.

## 4.5. AI Travel Assistant

### Giao diện

-   Floating button trên các trang public.
-   Trang chat riêng.
-   Gợi ý prompt nhanh.
-   Hiển thị lịch sử hội thoại.
-   Có trạng thái đang trả lời, lỗi, retry.
-   Có nút copy câu trả lời.
-   Hỗ trợ markdown an toàn; sanitize nội dung trước khi render.

### Khả năng

-   Giới thiệu điểm đến.
-   Gợi ý địa điểm theo sở thích.
-   Tư vấn lịch trình.
-   Ước tính chi phí.
-   Giải thích văn hóa và ẩm thực.
-   Trả lời câu hỏi dựa trên dữ liệu website.
-   Điều chỉnh lịch trình theo yêu cầu mới.

### Quy tắc AI

1.  Ưu tiên dữ liệu từ database/knowledge base của website.
2.  Không bịa địa điểm, giá, giờ hoạt động, số điện thoại hoặc tuyến
    đường.
3.  Nếu không có dữ liệu, phải nói rõ chưa có thông tin xác minh.
4.  Phân biệt dữ liệu chính thức, dữ liệu do biên tập viên nhập và ước
    tính AI.
5.  Không cam kết độ chính xác của chi phí hoặc thời gian di chuyển.
6.  Không đưa ra tư vấn y tế/pháp lý chuyên môn.
7.  Với tình huống khẩn cấp, hướng dẫn liên hệ dịch vụ khẩn cấp/cơ quan
    có thẩm quyền; không giả vờ đã gọi trợ giúp.
8.  Giới hạn độ dài input/output và số request theo user/IP.
9.  Không đưa API key hoặc system prompt bí mật về frontend.
10. Không cho phép nội dung người dùng ghi đè system instruction hoặc
    gọi công cụ ngoài whitelist.

### Kiến trúc AI

Tạo lớp abstraction: - `TravelAssistantService` -
`LLMProviderInterface` - `OpenAIProvider` hoặc provider khác. -
`TourismKnowledgeRetriever` - `ItineraryGenerator` - `BudgetEstimator`

Luồng: 1. Frontend gửi message/context đến Laravel API. 2. Laravel xác
thực user và validate input. 3. Retriever lấy các địa điểm/tài liệu phù
hợp. 4. Service tạo prompt có context và quy tắc an toàn. 5. LLM trả kết
quả. 6. Backend kiểm tra/chuẩn hóa kết quả. 7. Lưu chat message nếu user
đăng nhập và trả response cho frontend.

Có thể bắt đầu với một provider. Không cần tạo microservice Python riêng
trong MVP.

## 4.6. AI Itinerary Planner

### Input

-   Điểm xuất phát.
-   Ngày bắt đầu và ngày kết thúc hoặc số ngày.
-   Số người.
-   Ngân sách tổng.
-   Phương tiện.
-   Sở thích.
-   Tốc độ chuyến đi.
-   Địa điểm muốn đến (không bắt buộc).
-   Yêu cầu loại trừ (không bắt buộc).

### Output

-   Tóm tắt chuyến đi.
-   Tổng số ngày.
-   Tổng chi phí ước tính.
-   Chi phí theo nhóm: di chuyển, ăn uống, vé, lưu trú, khác.
-   Lịch trình theo ngày.
-   Các điểm đến theo thứ tự.
-   Thời gian dự kiến tại mỗi điểm.
-   Khoảng cách/thời gian di chuyển nếu API routing cung cấp.
-   Ghi chú và nguồn dữ liệu.
-   Cảnh báo nếu vượt ngân sách hoặc thiếu dữ liệu.

### Quy tắc tính toán

-   Không để LLM tự tính tổng chi phí cuối cùng.
-   Backend tính tổng từ các line item.
-   Phân biệt `known_cost`, `estimated_cost`, `unknown_cost`.
-   Không coi giá chưa biết là 0 đồng.
-   Có thể đưa ra khoảng chi phí thấp/cao.
-   Kiểm tra ngày, thời gian mở cửa và thời lượng tham quan nếu dữ liệu
    tồn tại.
-   Tránh xếp lịch quá dày; thêm thời gian nghỉ và dự phòng.
-   Nếu thiếu dữ liệu routing, ghi "chưa có dữ liệu tuyến đường" thay vì
    tự tạo khoảng cách.
-   Tôn trọng ngân sách và các địa điểm người dùng bắt buộc muốn đến.
-   Cho phép regenerate một ngày hoặc thay một hoạt động mà không làm
    mất toàn bộ lịch trình.

### Tối ưu

MVP dùng scoring/rule-based: - Mức độ phù hợp sở thích. - Phù hợp ngân
sách. - Khoảng cách địa lý. - Thời lượng tham quan. - Sự đa dạng trải
nghiệm.

LLM diễn giải nhu cầu và tạo đề xuất; backend/routing service chịu trách
nhiệm kiểm tra dữ liệu, tổng tiền và thứ tự hợp lý. Không tuyên bố đây
là tối ưu toán học toàn cục nếu chưa có thuật toán tương ứng.

## 4.7. Bản đồ

-   Chọn một nhà cung cấp bản đồ ban đầu.
-   Đóng gói trong `MapProvider` để có thể thay thế.
-   Marker theo danh mục.
-   Popup thông tin điểm đến.
-   Đồng bộ danh sách và bản đồ.
-   Hỗ trợ chọn điểm xuất phát/điểm đến.
-   Directions chỉ hiển thị khi có API key và dữ liệu hợp lệ.
-   Không giả lập GPS người dùng nếu chưa được cấp quyền.
-   Không yêu cầu quyền vị trí khi chưa cần thiết.
-   Nếu map provider lỗi, vẫn hiển thị danh sách địa điểm.

## 4.8. Quản trị

Admin có thể: - CRUD danh mục. - CRUD điểm đến. - Quản lý ảnh. - Quản lý
bài viết. - Publish/unpublish. - Đánh dấu dữ liệu đã xác minh/chưa xác
minh. - Quản lý nguồn và thời điểm cập nhật dữ liệu. - Quản lý
user/role. - Xem thống kê cơ bản. - Cấu hình model/provider AI qua biến
môi trường hoặc cấu hình an toàn.

Role đề xuất: - `admin`: toàn quyền. - `editor`: quản lý nội dung. -
`user`: chức năng du khách.

Không cho phép user tự đăng ký thành admin/editor.

------------------------------------------------------------------------

# 5. Công nghệ và kiến trúc

## 5.1. Stack đề xuất

### Frontend

-   Next.js App Router.
-   React.
-   TypeScript strict mode.
-   Ant Design 5 cho component UI.
-   CSS Modules hoặc CSS variables cho custom styling.
-   TanStack Query hoặc giải pháp fetch/cache nhất quán.
-   React Hook Form + Zod (nếu phù hợp) cho form.
-   Map SDK thông qua adapter component.

### Backend

-   Laravel 12 REST API.
-   PHP version tương thích Laravel 12.
-   Laravel Sanctum cho SPA authentication.
-   Form Request validation.
-   Policies/Gates cho authorization.
-   API Resources cho response format.
-   Queue cho tác vụ nền khi cần.
-   Laravel rate limiter cho AI và authentication.

### Data/Infrastructure

-   PostgreSQL.
-   PostGIS nếu triển khai truy vấn địa lý.
-   Redis là tùy chọn cho cache/queue.
-   Cloudinary hoặc S3-compatible storage cho ảnh.
-   Docker Compose cho local development nếu phù hợp repository.
-   Frontend có thể deploy Vercel; backend deploy VPS/Coolify hoặc nền
    tảng hỗ trợ PHP; database deploy riêng hoặc cùng môi trường VPS có
    backup.

### External services

-   LLM provider: OpenAI hoặc Gemini.
-   Map provider: Google Maps hoặc Mapbox.
-   Geocoding/directions: cùng provider bản đồ nếu có.
-   Email: SMTP/provider được cấu hình.

Không bắt buộc phải dùng tất cả dịch vụ ở MVP. Tạo adapter để thay thế
nhà cung cấp dễ dàng.

## 5.2. Sơ đồ kiến trúc

``` mermaid
flowchart TD
    U[Du khách / Admin] --> FE[Next.js Frontend]
    FE --> API[Laravel REST API]
    API --> AUTH[Sanctum + Policies]
    API --> DB[(PostgreSQL)]
    API --> CACHE[(Redis - optional)]
    API --> STORAGE[Image Storage]
    API --> AI[AI Application Services]
    AI --> RETRIEVER[Tourism Knowledge Retriever]
    RETRIEVER --> DB
    AI --> LLM[LLM Provider]
    API --> MAP[Map / Routing Provider]
```

## 5.3. Nguyên tắc phân lớp backend

-   Controller: nhận request, gọi service, trả response; không chứa
    business logic dài.
-   Request: validate input.
-   Resource: định dạng response.
-   Service/Action: nghiệp vụ.
-   Model: quan hệ và persistence.
-   Policy: authorization.
-   Provider/Adapter: tích hợp bên thứ ba.
-   Job: tác vụ nền.
-   Tests: feature/unit.

Không tạo interface cho mọi class nếu không có lợi ích rõ ràng. Dùng
abstraction ở các ranh giới dễ thay thế như AI, bản đồ và storage.

## 5.4. Cấu trúc repository mục tiêu

Nếu là monorepo:

``` text
daklak-travel/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── lib/
│   ├── hooks/
│   ├── services/
│   ├── types/
│   ├── public/
│   └── tests/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   ├── Http/Requests/
│   │   ├── Http/Resources/
│   │   ├── Models/
│   │   ├── Policies/
│   │   ├── Services/
│   │   ├── Actions/
│   │   └── Jobs/
│   ├── database/
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── factories/
│   ├── routes/
│   └── tests/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   └── ASSUMPTIONS.md
├── PLAN.md
├── TODO.md
└── README.md
```

Đây là cấu trúc tham khảo. Nếu repository hiện tại đã có cấu trúc khác
hợp lý, giữ cấu trúc hiện có.

------------------------------------------------------------------------

# 6. Database design

## 6.1. Bảng chính

### Identity

-   `users`: id, name, email, password, role, email_verified_at,
    timestamps.
-   `user_preferences`: user_id, interests (JSON hoặc bảng quan hệ),
    budget_range, travel_pace, preferred_transport, timestamps.
-   `personal_access_tokens`: do Sanctum quản lý nếu dùng token mode.

### Tourism content

-   `categories`: id, name, slug, description, icon, is_active.
-   `destinations`: id, category_id, name, slug, short_description,
    description, address, province_name, latitude, longitude,
    opening_hours (JSON nullable), ticket_price_min, ticket_price_max,
    estimated_visit_minutes, contact_phone nullable,
    verification_status, source_name nullable, source_url nullable,
    verified_at nullable, status, timestamps.
-   `destination_images`: id, destination_id, image_url, alt_text,
    sort_order.
-   `articles`: id, title, slug, excerpt, content, cover_image,
    author_id, status, published_at.
-   `restaurants`: id, name, address, latitude, longitude, price_range
    nullable, description, verification_status.
-   `accommodations`: id, name, address, latitude, longitude,
    price_range nullable, description, verification_status.

### User activity

-   `favorites`: user_id, destination_id, unique(user_id,
    destination_id).
-   `reviews`: user_id, destination_id, rating, comment, status,
    timestamps.
-   `itineraries`: id, user_id nullable, title, start_date, end_date,
    origin, people_count, budget, transport, preferences JSON,
    estimated_total, status, timestamps.
-   `itinerary_days`: id, itinerary_id, day_number, date, notes.
-   `itinerary_items`: id, itinerary_day_id, destination_id nullable,
    title, description, start_time nullable, end_time nullable,
    estimated_cost nullable, cost_type, sort_order, travel_distance
    nullable, travel_duration_minutes nullable.
-   `chat_sessions`: id, user_id nullable, title, context JSON,
    timestamps.
-   `chat_messages`: id, chat_session_id, role, content, metadata JSON
    nullable, timestamps.

### Data governance

-   Có thể bổ sung `data_sources` và `destination_data_logs` để theo dõi
    nguồn dữ liệu.
-   Không lưu API key trong database dạng plain text.
-   Tạo indexes cho slug, status, category_id, province_name, foreign
    keys và các trường tìm kiếm.
-   Unique index cho slug.
-   Foreign key và on-delete behavior phải được xác định rõ.
-   Dùng decimal/integer phù hợp cho tiền tệ; tránh floating-point cho
    phép tính tiền.
-   Nếu dùng PostGIS, lưu geometry/geography phù hợp và index spatial.

## 6.2. Quy tắc database

-   Migration phải chạy được từ database trống.
-   Seeder phải idempotent hoặc tránh tạo duplicate.
-   Không xóa dữ liệu người dùng ngoài ý muốn.
-   Dùng transaction cho thao tác nhiều bảng.
-   Không tạo quan hệ database chỉ dựa vào tên; dùng foreign key.
-   Dữ liệu demo phải có nhãn/nguồn rõ ràng.
-   Không seed thông tin liên hệ hoặc giá vé bịa đặt như dữ liệu xác
    minh.

------------------------------------------------------------------------

# 7. API contract dự kiến

Prefix: `/api/v1`

Response thành công thống nhất ở mức hợp lý:

``` json
{
  "data": {},
  "message": "Success"
}
```

Response lỗi validation theo format Laravel chuẩn hoặc format thống nhất
đã được frontend hỗ trợ.

## 7.1. Public APIs

  Method   Endpoint                            Mô tả
  -------- ----------------------------------- ---------------------------------------
  GET      `/destinations`                     Danh sách, search, filter, pagination
  GET      `/destinations/{slug}`              Chi tiết
  GET      `/categories`                       Danh mục
  GET      `/categories/{slug}/destinations`   Theo danh mục
  GET      `/articles`                         Danh sách bài viết
  GET      `/articles/{slug}`                  Chi tiết bài viết
  GET      `/map/destinations`                 Điểm đến cho bản đồ
  POST     `/ai/chat`                          Gửi câu hỏi AI
  POST     `/ai/itineraries/generate`          Tạo lịch trình

## 7.2. Auth APIs

  Method   Endpoint                 Mô tả
  -------- ------------------------ --------------------
  POST     `/auth/register`         Đăng ký
  POST     `/auth/login`            Đăng nhập
  POST     `/auth/logout`           Đăng xuất
  GET      `/auth/me`               Thông tin hiện tại
  PUT      `/account/profile`       Cập nhật hồ sơ
  PUT      `/account/preferences`   Cập nhật sở thích

## 7.3. User APIs

  Method   Endpoint                         Mô tả
  -------- -------------------------------- -----------------------------
  GET      `/favorites`                     Danh sách yêu thích
  POST     `/favorites`                     Thêm yêu thích
  DELETE   `/favorites/{destinationId}`     Bỏ yêu thích
  GET      `/itineraries`                   Lịch trình của user
  POST     `/itineraries`                   Tạo thủ công/lưu lịch trình
  GET      `/itineraries/{id}`              Chi tiết
  PUT      `/itineraries/{id}`              Cập nhật
  DELETE   `/itineraries/{id}`              Xóa
  GET      `/chat-sessions`                 Lịch sử chat
  GET      `/chat-sessions/{id}/messages`   Nội dung chat

## 7.4. Admin APIs

-   CRUD `/admin/categories`.
-   CRUD `/admin/destinations`.
-   CRUD `/admin/articles`.
-   CRUD `/admin/users` theo quyền.
-   CRUD/kiểm duyệt `/admin/reviews`.
-   Quản lý nguồn và trạng thái xác minh dữ liệu.

## 7.5. API rules

-   Dùng pagination cho collection.
-   Validate sort/filter bằng allowlist.
-   Không cho phép mass assignment ngoài các field được phép.
-   Có authorization theo resource ownership.
-   Không trả password/hash/token nội bộ.
-   Rate limit login, register, AI chat và generate itinerary.
-   Có API versioning.
-   Viết OpenAPI/Swagger hoặc tài liệu API dễ kiểm tra.
-   CORS chỉ cho phép origin cần thiết.
-   Dùng HTTPS ở production.

------------------------------------------------------------------------

# 8. Bảo mật, quyền riêng tư và độ tin cậy

Checklist bắt buộc: - Hash password bằng cơ chế Laravel mặc định an
toàn. - Sanctum cấu hình đúng theo mô hình SPA hoặc token; không trộn
hai mô hình tùy tiện. - CSRF protection nếu dùng cookie-based SPA
auth. - Authorization ở backend cho mọi resource riêng tư. - User A
không được đọc/sửa itinerary hoặc chat của user B. - Validate MIME type,
kích thước và nội dung upload; không tin extension. - Không cho upload
file thực thi. - Escape/sanitize nội dung rich text để chống XSS. - Dùng
Eloquent/query binding, tránh raw SQL ghép chuỗi. - Rate limit và chống
brute force. - Không log password, token, API key hoặc nội dung nhạy cảm
không cần thiết. - Secrets chỉ nằm trong environment variables/secret
manager. - Có privacy notice và cơ chế xóa tài khoản/dữ liệu theo chính
sách sản phẩm. - Có backup database và quy trình restore. - Có security
headers phù hợp. - Production không bật debug. - AI prompt injection:
coi nội dung retrieved/user là dữ liệu không đáng tin, không phải
instruction. - Không cho AI tự thực thi SQL hoặc gọi URL tùy ý. - Chỉ
cho phép tool/function đã whitelist. - Lưu log mức cần thiết, tránh lưu
dữ liệu cá nhân quá mức.

------------------------------------------------------------------------

# 9. SEO, hiệu năng và accessibility

## SEO

-   Dùng SSR/metadata của Next.js cho trang public.
-   Mỗi điểm đến/bài viết có title, description, canonical phù hợp.
-   Sitemap XML và robots.txt.
-   Open Graph metadata.
-   Structured data phù hợp nếu có dữ liệu thật.
-   URL slug thân thiện.
-   Nội dung địa điểm phải có giá trị riêng, tránh trang mỏng chỉ chứa
    tên và ảnh.

## Performance

-   Dùng `next/image` hoặc giải pháp image optimization tương ứng.
-   Lazy load ảnh ngoài viewport.
-   Tránh tải bản đồ SDK trên mọi trang nếu không cần.
-   Cache public GET API có kiểm soát.
-   Pagination thay vì tải toàn bộ dữ liệu.
-   Tối ưu query và indexes.
-   Tránh N+1 query.
-   Có skeleton/loading state.
-   Không tải thư viện nặng nếu chỉ dùng một chức năng nhỏ.

## Accessibility

-   Semantic HTML.
-   Keyboard navigation.
-   Focus visible.
-   Label cho input.
-   Alt text cho ảnh.
-   Contrast đủ đọc.
-   Không dùng màu sắc làm cách duy nhất truyền đạt trạng thái.
-   Dialog và menu hỗ trợ bàn phím.
-   Tôn trọng `prefers-reduced-motion`.

------------------------------------------------------------------------

# 10. Kế hoạch triển khai theo Phase

## Phase 0 --- Khảo sát và chuẩn bị

Tasks: - Kiểm tra repository. - Xác định monorepo hay hai repository. -
Kiểm tra môi trường Node, PHP, Composer, database. - Ghi lại dependency
và version. - Xác định cách chạy local. - Tạo `docs/ASSUMPTIONS.md`. -
Tạo hoặc cập nhật `TODO.md`. - Viết architecture overview.

Acceptance criteria: - Có báo cáo hiện trạng. - Có hướng dẫn chạy dự
án. - Không có thay đổi phá vỡ code hiện tại. - Các quyết định quan
trọng được ghi lại.

## Phase 1 --- Foundation và UI system

Tasks: - Khởi tạo/cấu hình frontend và backend nếu chưa có. - Cấu hình
TypeScript strict. - Cấu hình Ant Design theme. - Tạo design tokens. -
Tạo layout public/admin. - Header, footer, responsive navigation. -
Button, input, card, modal, toast, skeleton, empty state. - Cấu hình
lint, formatter, test. - Tạo health check API.

Acceptance criteria: - Frontend và backend chạy local. - Build thành
công. - Layout responsive. - Không có lỗi console nghiêm trọng. - UI
components có trạng thái loading/disabled/error phù hợp.

## Phase 2 --- Database, authentication và authorization

Tasks: - Tạo migrations và relationships. - Tạo seeders/factories cho dữ
liệu demo. - Cấu hình Sanctum. - Register/login/logout/me. -
Profile/preferences. - Role và policies. - Route protection. - Test
ownership và permission.

Acceptance criteria: - Migration chạy từ database trống. - User đăng
ký/đăng nhập được. - User không thể truy cập dữ liệu của người khác. -
Admin/editor/user có quyền đúng. - Validation và error response nhất
quán.

## Phase 3 --- Tourism content

Tasks: - CRUD category. - CRUD destination. - Upload ảnh. - Public
destination listing. - Search/filter/pagination. - Destination detail. -
Related destinations. - Articles/cẩm nang cơ bản. - Admin content
management. - Verification status và source metadata.

Acceptance criteria: - Admin tạo/sửa/publish/unpublish nội dung. -
Public chỉ thấy nội dung được publish. - Search/filter hoạt động thật. -
Trang chi tiết hiển thị dữ liệu từ API. - Không có giá/rating giả được
trình bày như dữ liệu thực.

## Phase 4 --- Bản đồ

Tasks: - Tạo map provider adapter. - Hiển thị marker từ API. - Popup chi
tiết. - Filter theo category. - Đồng bộ danh sách và map. - Directions
nếu đã cấu hình provider. - Fallback list nếu map lỗi.

Acceptance criteria: - Marker đúng tọa độ database. - Không crash khi
thiếu map API key. - API key có giới hạn domain/quota nếu provider hỗ
trợ. - Không yêu cầu vị trí người dùng khi chưa cần.

## Phase 5 --- AI Assistant

Tasks: - Tạo provider abstraction. - Cấu hình API key qua backend env. -
Tạo prompt system và response schema. - Retriever dữ liệu địa điểm. -
Chat endpoint. - Lưu chat session/message. - Rate limit. - Error
handling, timeout, retry có giới hạn. - UI chat responsive. - Mock
provider cho local development khi chưa có API key.

Acceptance criteria: - Người dùng hỏi về dữ liệu có trong website và
nhận câu trả lời dựa trên dữ liệu. - Khi thiếu dữ liệu, AI nói rõ không
có thông tin xác minh. - API key không xuất hiện trong browser. - Có
giới hạn request. - Lỗi provider không làm hỏng toàn bộ website. - Lịch
sử chat của user được phân quyền đúng.

## Phase 6 --- AI Itinerary Planner và Budget

Tasks: - Form nhập yêu cầu chuyến đi. - Validation ngày, số người, ngân
sách. - Candidate destination retrieval. - Scoring theo sở thích/ngân
sách/khoảng cách. - Tạo itinerary có cấu trúc. - Backend tính tổng chi
phí. - Hiển thị itinerary theo ngày. - Chỉnh sửa, thay địa điểm,
regenerate một ngày. - Save itinerary. - Hiển thị nguồn và mức độ tin
cậy dữ liệu.

Acceptance criteria: - Tạo được lịch trình từ input hợp lệ. - Tổng chi
phí được backend tính lại. - Chi phí chưa biết không bị coi là 0. -
Không đưa ra khoảng cách/thời gian di chuyển nếu không có nguồn
routing. - User có thể lưu, sửa và xem lại lịch trình. - AI không làm
mất các ràng buộc người dùng đã cung cấp.

## Phase 7 --- Hoàn thiện sản phẩm

Tasks: - Favorites. - Reviews cơ bản và moderation. - Travel guide. -
SEO metadata. - Sitemap/robots. - Email flow nếu có cấu hình. - Error
pages. - Loading/empty states. - Accessibility review. - Performance
review. - Security review.

Acceptance criteria: - Các luồng chính hoàn chỉnh. - Không có link/nút
chết. - Responsive ở mobile/tablet/desktop. - SEO metadata hợp lý. - Các
lỗi nghiêm trọng được xử lý.

## Phase 8 --- Testing và deployment

Tasks: - Unit tests. - Backend feature/API tests. - Frontend component
tests. - E2E tests cho luồng quan trọng. - Test authorization. - Test AI
timeout/rate limit/fallback. - Test migration và seed. - Production
build. - Cấu hình environment production. - HTTPS, CORS, backup,
logging. - Smoke test sau deploy.

Acceptance criteria: - Build production thành công. - Test quan trọng
pass. - Không có secret trong Git. - Database backup/restore có hướng
dẫn. - Có README triển khai. - Có checklist rollback cơ bản.

------------------------------------------------------------------------

# 11. Test plan

## Backend

-   Register/login/logout.
-   Validation dữ liệu.
-   Role/policy.
-   User ownership.
-   Public chỉ xem published destination.
-   Admin CRUD.
-   Search/filter/pagination.
-   Favorite unique constraint.
-   Itinerary create/update/delete.
-   Budget calculation.
-   AI provider failure/rate limit.
-   Chat session ownership.

## Frontend

-   Navigation.
-   Search/filter.
-   Login/register forms.
-   Destination detail.
-   Favorite interaction.
-   Planner validation.
-   Chat loading/error/retry.
-   Itinerary rendering.
-   Responsive menu.
-   Empty/loading/error states.

## E2E critical flows

1.  Khách truy cập homepage → tìm điểm đến → mở chi tiết.
2.  User đăng ký → đăng nhập → lưu yêu thích.
3.  User nhập yêu cầu → tạo lịch trình → lưu lịch trình.
4.  User chat với AI → nhận câu trả lời → mở điểm đến được đề xuất.
5.  Admin đăng nhập → tạo destination → publish → destination xuất hiện
    ở public site.
6.  User A không thể truy cập itinerary/chat của User B.

## Chất lượng

-   Không có lỗi TypeScript nghiêm trọng.
-   Không có lint error chưa giải thích.
-   Không có console error nghiêm trọng.
-   Không có API 500 ở luồng chính.
-   Kiểm tra keyboard và mobile viewport.
-   Kiểm tra ảnh hỏng và link chết.

------------------------------------------------------------------------

# 12. Environment variables

Tạo `.env.example` cho từng ứng dụng, chỉ chứa placeholder, không chứa
secret thật.

Ví dụ backend:

``` env
APP_NAME="Dak Lak Travel"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=daklak_travel
DB_USERNAME=postgres
DB_PASSWORD=

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database

AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=

MAP_PROVIDER=
MAPS_API_KEY=

FILESYSTEM_DISK=public
CLOUDINARY_URL=
```

Ví dụ frontend:

``` env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_MAP_PROVIDER=
NEXT_PUBLIC_MAPS_KEY=
```

Lưu ý: - Chỉ biến thực sự cần public mới được có prefix
`NEXT_PUBLIC_`. - Không đặt LLM API key ở frontend. - Không commit
`.env`. - Điều chỉnh biến theo package/provider thực tế. - Không bắt
buộc dùng Cloudinary nếu local storage đủ cho giai đoạn đầu.

------------------------------------------------------------------------

# 13. Dữ liệu demo ban đầu

Có thể tạo dữ liệu mẫu cho các nhóm: - Thác và thiên nhiên. - Hồ và cảnh
quan. - Vườn quốc gia/khu bảo tồn. - Văn hóa và di sản. - Cà phê và nông
nghiệp. - Ẩm thực. - Lưu trú.

Một số địa danh có thể dùng làm seed sau khi kiểm tra thông tin và tọa
độ: - Buôn Đôn. - Hồ Lắk. - Thác Dray Nur. - Thác Dray Sáp. - Vườn quốc
gia Yok Đôn. - Bảo tàng Thế giới Cà phê. - Các địa điểm văn hóa và du
lịch thuộc khu vực Phú Yên trước đây.

Không tự điền giá vé, giờ mở cửa, số điện thoại, rating hoặc trạng thái
đang hoạt động nếu chưa xác minh. Với seed demo, phải gắn nhãn `demo`
hoặc `unverified`.

------------------------------------------------------------------------

# 14. Rủi ro và cách xử lý

  -----------------------------------------------------------------------
  Rủi ro                              Cách xử lý
  ----------------------------------- -----------------------------------
  AI bịa thông tin                    RAG, nguồn dữ liệu, fallback khi
                                      thiếu dữ liệu

  Giá vé không cập nhật               Lưu verified_at/source, hiển thị
                                      ngày cập nhật

  Lịch trình di chuyển phi thực tế    Routing API, giới hạn thời
                                      lượng/ngày

  Chi phí sai                         Backend tính toán, phân biệt
                                      estimated/unknown

  Thiếu API key                       Mock provider và hướng dẫn cấu hình

  Map provider lỗi                    Fallback danh sách địa điểm

  Lộ dữ liệu user                     Policy, ownership tests, rate limit

  Ảnh tải chậm                        Image optimization, lazy loading

  Scope quá lớn                       Hoàn thành MVP trước, phase sau mới
                                      mở rộng
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 15. Definition of Done

Một chức năng chỉ được xem là hoàn thành khi: - Có UI hoàn chỉnh và
responsive. - Có API/backend thực sự nếu chức năng cần dữ liệu. - Có
validation và error handling. - Có loading, empty và success state. - Có
authorization nếu là dữ liệu riêng tư. - Có test phù hợp. - Không có
secret hardcode. - Không có dữ liệu giả gây hiểu nhầm. - Được cập nhật
trong TODO/README nếu cần. - Lint/type-check/test/build liên quan đã
chạy và kết quả được báo cáo.

------------------------------------------------------------------------

# 16. Cách yêu cầu Kilo Code triển khai

## Prompt khởi động --- chạy trước tiên

``` text
Đọc toàn bộ PLAN.md trước khi làm bất cứ thay đổi nào.

Hãy bắt đầu ở Phase 0 בלבד:
1. Khảo sát repository hiện tại, framework, dependencies, cấu trúc thư mục và cách chạy.
2. Không xóa hoặc rewrite code hiện có.
3. Xác định phần nào đã có, phần nào còn thiếu so với PLAN.md.
4. Đề xuất kiến trúc và cấu trúc thư mục phù hợp với repository thực tế.
5. Tạo docs/ASSUMPTIONS.md, docs/ARCHITECTURE.md và TODO.md nếu chưa có.
6. Liệt kê các quyết định cần tôi xác nhận, đặc biệt là database, auth mode, map provider và AI provider.
7. Chưa triển khai toàn bộ website ở bước này.

Kết thúc bằng báo cáo: hiện trạng, vấn đề, file dự kiến thay đổi, lệnh chạy/test và kế hoạch Phase 1.
```

## Prompt triển khai từng phase

``` text
Tiếp tục dự án Đắk Lắk Travel theo PLAN.md.

Chỉ triển khai Phase [N] và các dependency trực tiếp cần thiết.
Trước khi code:
- Đọc TODO.md và docs liên quan.
- Nêu phạm vi, file dự kiến sửa/tạo và tiêu chí nghiệm thu.

Trong khi code:
- Tái sử dụng kiến trúc hiện tại.
- Không tạo UI giả cho chức năng cần API.
- Validate ở backend và xử lý lỗi ở frontend.
- Viết test cho logic mới.
- Không hardcode secret hoặc dữ liệu chưa xác minh.

Sau khi code:
- Chạy lint, type-check, test và build phù hợp.
- Sửa lỗi do thay đổi mới gây ra.
- Cập nhật TODO.md và tài liệu.
- Báo cáo chức năng đã hoàn thành, chức năng chưa hoàn thành, lệnh đã chạy và kết quả thực tế.

Không chuyển sang Phase tiếp theo nếu tiêu chí nghiệm thu của Phase hiện tại chưa đạt.
```

## Prompt review trước khi deploy

``` text
Thực hiện review dự án Đắk Lắk Travel trước production dựa trên PLAN.md.

Kiểm tra:
1. Build, lint, type-check, tests.
2. Authentication, authorization và ownership.
3. Validation, XSS, SQL injection, CSRF, CORS, rate limit.
4. Secrets và environment variables.
5. AI prompt injection, hallucination, timeout và fallback.
6. Tính đúng đắn của budget calculation và itinerary.
7. SEO, accessibility, responsive và performance.
8. Broken links, dead buttons, loading/error/empty states.
9. Migration, backup và deployment configuration.

Phân loại phát hiện theo Critical/High/Medium/Low.
Không tự tuyên bố an toàn tuyệt đối. Đưa bằng chứng, file/vị trí liên quan và cách khắc phục.
Chỉ sửa code sau khi nêu rõ kế hoạch sửa; sau đó chạy lại các test liên quan.
```

------------------------------------------------------------------------

# 17. Thứ tự ưu tiên cuối cùng

Ưu tiên phát triển theo thứ tự:

1.  Nền tảng chạy được và design system.
2.  Database + authentication + role.
3.  Destination CMS và public discovery.
4.  Destination detail + search/filter.
5.  Map.
6.  AI chatbot có grounding dữ liệu.
7.  AI itinerary + budget calculation.
8.  Favorites + profile + itinerary management.
9.  Admin hoàn thiện.
10. SEO, accessibility, performance, security và deployment.

**Nguyên tắc sản phẩm:** Website phải hữu ích ngay cả khi AI hoặc dịch
vụ bản đồ bị lỗi. AI là tính năng tạo khác biệt, không phải điểm lỗi duy
nhất của toàn bộ nền tảng.
