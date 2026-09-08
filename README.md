# ToyToiShop

ToyToiShop là dự án e-commerce full-stack cho cửa hàng đồ chơi/anime collectibles. Dự án có frontend React/Vite và backend Spring Boot, hỗ trợ mua hàng, giỏ hàng, quản trị sản phẩm, đơn hàng, khuyến mãi, tồn kho, đánh giá/bình luận và gợi ý sản phẩm bằng FP-Growth.

## Đánh Giá Dự Án

### Có nên đưa vào CV không?

Có. Đây là một dự án đủ tốt để đưa vào CV vì có phạm vi lớn, có backend thật, phân quyền, thanh toán, quản trị, migration database, test và thuật toán recommendation. Khi đưa vào CV, nên trình bày như một dự án full-stack e-commerce thay vì chỉ là website bán hàng.

Điểm mạnh nổi bật:

- Full-stack: React 19, Vite, Tailwind CSS, Spring Boot 3, Spring Security, JPA, PostgreSQL.
- Có nghiệp vụ thực tế: sản phẩm, biến thể, giỏ hàng, checkout, đơn hàng, tồn kho, nhà cung cấp, khuyến mãi, banner, tài khoản người dùng.
- Có bảo mật: JWT, RBAC cho admin/staff/customer, rate limiting, ownership check cho đơn hàng.
- Có dữ liệu nâng cao: Flyway migration, seed catalog, kiểm tra ràng buộc nghiệp vụ.
- Có recommendation: FP-Growth/association rules cho gợi ý sản phẩm theo đơn hàng và hành vi.
- Có test backend: unit/service/controller/security flow tests.

Điểm nên cải thiện trước khi demo với nhà tuyển dụng:

- Chuẩn hóa UI text tiếng Việt đang bị lỗi encoding ở một số màn hình.
- Cải thiện accessibility: label/input, aria-label cho button icon, key ổn định cho list.
- Không lưu JWT trong localStorage nếu muốn nâng cấp bảo mật production.
- Tách một số component lớn như `ProductDetailPage`, `CheckoutPage`, `AppProvider`.
- Thêm Docker Compose cho PostgreSQL + backend + frontend để demo nhanh hơn.

### Gợi ý ghi vào CV

**ToyToiShop - Full-stack E-commerce Platform**

- Built a full-stack anime collectibles e-commerce platform using React, Vite, Spring Boot, PostgreSQL, Spring Security and JWT.
- Implemented product variants, shopping cart, checkout, order management, inventory receipts, promotions, banners, user profiles and admin/staff dashboards.
- Designed role-based access control for admin, staff and customer flows, including order ownership checks and rate limiting.
- Integrated Flyway database migrations and backend test coverage for customer, staff, security and recommendation flows.
- Built an FP-Growth recommendation module to mine frequent product itemsets and generate association-rule based product suggestions.

## Tính Năng Chính

### Customer

- Đăng ký, đăng nhập, quản lý hồ sơ và địa chỉ giao hàng.
- Xem danh sách sản phẩm, lọc theo danh mục, tìm kiếm, sắp xếp, lọc giá/còn hàng/giảm giá.
- Xem chi tiết sản phẩm, biến thể, tồn kho, khuyến mãi.
- Giỏ hàng, mã giảm giá, checkout, lịch sử đơn hàng.
- Yêu thích sản phẩm, bình luận, đánh giá sao.
- Gợi ý sản phẩm thường mua cùng.

### Admin/Staff

- Quản lý sản phẩm, danh mục, biến thể.
- Quản lý banner, khuyến mãi, voucher.
- Quản lý đơn hàng và trạng thái đơn.
- Quản lý tồn kho, nhà cung cấp, phiếu nhập.
- Dashboard doanh thu, báo cáo bán hàng, thống kê hệ thống.
- Kiểm duyệt bình luận và phản hồi khách hàng.
- Chạy lại recommendation mining.

### Backend

- REST API Spring Boot.
- Spring Security + JWT.
- RBAC theo vai trò `admin`, `staff`, `customer`.
- PostgreSQL + Flyway migration.
- Upload ảnh sản phẩm, banner, avatar.
- VNPay sandbox config.
- FP-Growth recommendation engine.

## Cấu Trúc Thư Mục

```text
toytoishop/
  backend/      Spring Boot API
  frontend/     React/Vite client
  uploads/      Media upload local
  toytoishop.mdj UML/design file
```

## Yêu Cầu Môi Trường

- Java 17+
- Maven Wrapper đã có sẵn trong `backend`
- Node.js 20+
- npm
- PostgreSQL

## Cài Đặt Database

Tạo database PostgreSQL:

```sql
CREATE DATABASE toytoishop_db;
```

Cập nhật biến môi trường backend trong `backend/.env` dựa trên `backend/.env.example`:

```env
DB_URL=jdbc:postgresql://localhost:5432/toytoishop_db
DB_USERNAME=postgres
DB_PASSWORD=your_password
SERVER_PORT=8080
JPA_DDL_AUTO=none
SHOW_SQL=false
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
JWT_SECRET=change-me-to-a-long-random-secret-at-least-32-characters
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_EXPIRATION_MS=604800000
```

Flyway sẽ tự chạy migration khi backend khởi động.

## Chạy Backend

```powershell
cd backend
copy .env.example .env
.\mvnw.cmd spring-boot:run
```

API chạy tại:

```text
http://localhost:8080/api
```

Chạy test backend:

```powershell
cd backend
.\mvnw.cmd test
```

## Chạy Frontend

Cập nhật `frontend/.env` dựa trên `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_NAME=ToiToy Shop
VITE_APP_VERSION=1.0.0
```

Cài dependencies và chạy dev server:

```powershell
cd frontend
npm install
npm run dev
```

Frontend chạy tại:

```text
http://localhost:5173
```

Build production:

```powershell
cd frontend
npm run build
```

Kiểm tra lint:

```powershell
cd frontend
npm run lint
```

## Quy Trình Chạy Đầy Đủ

1. Mở PostgreSQL và tạo database `toytoishop_db`.
2. Tạo `backend/.env` từ `backend/.env.example`.
3. Chạy backend bằng `.\mvnw.cmd spring-boot:run`.
4. Tạo `frontend/.env` từ `frontend/.env.example`.
5. Chạy frontend bằng `npm run dev`.
6. Mở `http://localhost:5173`.

## Tài Khoản Mẫu

Tài khoản mẫu phụ thuộc vào seed data trong các migration và initializer. Nếu database trống, hãy chạy backend để Flyway/initializer tạo dữ liệu, sau đó kiểm tra bảng `users` hoặc đăng ký tài khoản mới từ frontend.

## Kiểm Tra Chất Lượng Hiện Tại

Các lệnh đã được kiểm tra:

```powershell
cd frontend
npm run lint
npm run build

cd backend
.\mvnw.cmd test
```

Kết quả gần nhất:

- Frontend lint: pass (0 errors, 0 warnings).
- Frontend build: pass (Vite production build hoàn tất 100%).
- Backend tests: pass, **76 tests** (0 failure, 0 error). Bao gồm các testcases toàn diện cho Kho (Pessimistic Lock), Thanh toán VNPay (Chống Price Tampering), Khuyến mãi Voucher, Cộng đồng & Đánh giá (Review/Rating/Comment/Like), Phân quyền RBAC & Order Ownership, và Thuật toán FP-Growth.

> Xem chi tiết tài liệu chuẩn bị phỏng vấn, kịch bản live demo 5 phút và câu trả lời theo mô hình STAR tại: [DEMO_PHONG_VAN.md](DEMO_PHONG_VAN.md)

## Những File Đã Dọn

Các file/thư mục sinh ra hoặc tạm thời đã được xóa:

- `frontend/dist`
- `backend/target`
- `frontend/src/components/layout/header/TopBar.jsx.new`
- `backend/src/main/resources/db/migration/_V29__backfill_variant_sale_price.sql.bak`

Các mục không xóa vì vẫn có thể cần cho chạy local hoặc dữ liệu:

- `frontend/node_modules`
- `.env`
- `uploads`
- `toytoishop.mdj`

## Ghi Chú Bảo Mật

- Không commit file `.env`.
- Đổi `JWT_SECRET` trước khi chạy ở môi trường thật.
- VNPay config trong production phải lấy từ biến môi trường thật.
- Nên nâng cấp token sang HttpOnly cookie nếu muốn triển khai public.
