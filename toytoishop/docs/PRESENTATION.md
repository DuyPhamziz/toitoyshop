# Slide 1 — Tiêu đề
- Tiêu đề: Giới thiệu dự án Toytoishop
- Người thuyết trình: (tên) — Ngày: 2026-04-04
- TL;DR: Web TMĐT — Backend: Spring Boot (Java 17) | Frontend: React + Vite

# Slide 2 — Mục tiêu & Phạm vi
- Mục tiêu: Bán hàng trực tuyến, quản lý sản phẩm, giỏ hàng, đơn hàng, khuyến mãi và báo cáo admin.
- Phạm vi demo: Đăng nhập/đăng ký, giỏ hàng, checkout, áp mã khuyến mãi, upload ảnh sản phẩm, trang admin.

# Slide 3 — Kiến trúc tổng quan
- Backend: Spring Boot 3.2.5, JPA/Hibernate, Spring Security + JWT, PostgreSQL.
- Frontend: React (v19) + Vite, TailwindCSS, axios, React Query, zustand.
- Endpoint base: `/api` (config: `application.properties`).

# Slide 4 — Cấu trúc thư mục chính
- `backend/`: source Spring Boot — controllers, services, repositories, entities, resources.
- `frontend/`: React app — `src/api`, `src/pages`, `src/store`, `src/app/router`.
- `uploads/`: ảnh sản phẩm, banner, user.

# Slide 5 — Backend: điểm then chốt
- Entrypoint: `com.example.ToytoishopApplication` ([backend/src/main/java/com/example/ToytoishopApplication.java](backend/src/main/java/com/example/ToytoishopApplication.java)).
- Cấu hình: [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties).
- Controllers quan trọng: `AuthController`, `CartController`, `OrderController`, `ProductController`, `PromotionController`.
- DB schema & migrations: `src/main/resources/db/schema-postgresql.sql` và `src/main/resources/db/migration/`.

# Slide 6 — Frontend: điểm then chốt
- Entry: [frontend/src/main.jsx](frontend/src/main.jsx) và [frontend/src/App.jsx](frontend/src/App.jsx).
- HTTP client: [frontend/src/api/axiosClient.js](frontend/src/api/axiosClient.js) (interceptors + auth).
- Router & bảo mật client: `ProtectedRoute`, `RequireAdmin`, `RequireBackoffice`.
- State: `frontend/src/store/*` (cartStore, ordersStore, favoritesStore, uiStore).

# Slide 7 — Luồng chính: Checkout (từng bước)
1. Người dùng frontend gửi request checkout (nếu có mã -> gọi `/api/promotions/validate`).
2. Frontend gọi `POST /api/orders/checkout`.
3. Backend: `OrderController.checkout()` -> `OrderService.checkout()` -> persist `Order` + `OrderItem`, xử lý thanh toán.
4. Kết quả trả về OrderResponse, frontend hiển thị trang kết quả.

# Slide 8 — Luồng chính: Áp voucher
- Frontend: gọi `POST /api/promotions/validate` với `{ code, subtotal }`.
- Backend: `PromotionController.validateVoucher()` -> `PromotionServiceImpl.validateVoucher()` (kiểm tra active, thời hạn, minOrder, maxUsage, type PERCENT/FIXED/FREESHIP, cap maxDiscount).

# Slide 9 — Upload ảnh sản phẩm
- API: `POST /api/products/upload-image` (multipart form, field `file`) trả về `imageUrl`.
- Lưu file vào thư mục cấu hình `app.upload.product-images-dir` (mặc định `uploads/products`).
- Ảnh phục vụ: `GET /api/products/images/{fileName}`.

# Slide 10 — Chạy nhanh (dev)
- Backend (Windows):
```
cd backend
mvnw.cmd spring-boot:run
```
- Frontend:
```
cd frontend
npm install
npm run dev
```

# Slide 11 — File hữu ích để đọc (ưu tiên)
- [backend/pom.xml](backend/pom.xml) — Maven deps
- [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties) — config
- [backend/src/main/java/com/example/auth/controller/AuthController.java](backend/src/main/java/com/example/auth/controller/AuthController.java)
- [backend/src/main/java/com/example/cart/controller/CartController.java](backend/src/main/java/com/example/cart/controller/CartController.java)
- [backend/src/main/java/com/example/order/controller/OrderController.java](backend/src/main/java/com/example/order/controller/OrderController.java)
- [backend/src/main/java/com/example/product/controller/ProductController.java](backend/src/main/java/com/example/product/controller/ProductController.java)
- [backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java](backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java)
- [frontend/package.json](frontend/package.json)
- [frontend/src/api/axiosClient.js](frontend/src/api/axiosClient.js)
- [frontend/src/store/cartStore.js](frontend/src/store/cartStore.js)

# Slide 12 — Vấn đề & đề xuất
- Vấn đề: thiếu README/Swagger, `JWT_SECRET` bắt buộc, Flyway disabled (migration scripts có nhưng không chạy tự động).
- Đề xuất: thêm README chạy local, thêm script seed data, bật Swagger cho API docs, thêm scripts kiểm thử end-to-end.

# Slide 13 — Next steps
- Muốn mình tạo thêm sơ đồ luồng (sequence) cho checkout/voucher không? Trả lời: Có / Không.
