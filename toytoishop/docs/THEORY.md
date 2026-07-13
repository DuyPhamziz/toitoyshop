# Lý thuyết & Q&A cho buổi thuyết trình Toytoishop

Tài liệu này tổng hợp lý thuyết, logic và các câu hỏi thường gặp để bạn sẵn sàng trả lời giảng viên về code và chức năng chính.

## 1. Tổng quan kiến trúc
- Backend: Java 17, Spring Boot 3.2.5, Spring Data JPA (Hibernate), Spring Security (JWT), PostgreSQL. (Xem `application.properties`)
- Frontend: React (v19) + Vite, TailwindCSS, `axios`, `@tanstack/react-query`, `zustand` (state local). (Xem `frontend/package.json`)
- Endpoint base backend: `/api` (config: [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties)).

## 2. Các layer chính và trách nhiệm
- Controller: nhận HTTP request, validate DTO (`@Valid`), trả `ApiResponse` và delegate xuống Service. (ví dụ: [backend/src/main/java/com/example/order/controller/OrderController.java](backend/src/main/java/com/example/order/controller/OrderController.java)).
- Service: business logic, ràng buộc nghiệp vụ, transaction boundary (`@Transactional` thường đặt ở Service). Service gọi Repository để thao tác DB.
- Repository: interface Spring Data JPA, chịu trách nhiệm truy vấn/ghi dữ liệu.
- Entity / DTO / Mapper: Entity là model lưu DB; DTO dùng để trao đổi API; Mapper (nếu có) để chuyển đổi.

## 3. Authentication & Authorization (bảo mật)
- Authentication: dùng JWT. Sau login (`/api/auth/login`) server trả access token (+ refresh token). Frontend lưu token (thường `localStorage`) và axios interceptor gắn `Authorization: Bearer <token>`.
- Authorization: `@PreAuthorize` ở controller method để hạn chế role (`CUSTOMER`, `STAFF`, `ADMIN`, `MODERATOR`). Ngoài ra `AccessControlService` kiểm tra quyền sở hữu (ví dụ order/checkout) trước khi cho phép thao tác.
- Files tham khảo: [backend/src/main/java/com/example/auth/controller/AuthController.java](backend/src/main/java/com/example/auth/controller/AuthController.java), `security` package (ví dụ `JwtUserDetails`).

## 4. Luồng chính: Checkout (tóm tắt)
1. Frontend: thu giỏ hàng -> người dùng bắt đầu checkout -> (nếu có) gọi `/api/promotions/validate` để kiểm tra voucher.
2. Frontend gửi `POST /api/orders/checkout` với dữ liệu thanh toán và địa chỉ.
3. Backend `OrderService.checkout()`:
   - Xác thực ownership (AccessControlService).
   - Lấy thông tin sản phẩm/variant từ DB, kiểm tra tồn kho.
   - Tính toán subtotal, shipping, giảm giá (voucher), tổng tiền.
   - Tạo `Order` + `OrderItem` (persist) trong 1 transaction.
   - Giảm tồn kho tương ứng (hoặc reserve tùy cách áp dụng).
   - Khởi tạo payment (nếu cần) và trả response.
4. Payment callback (ví dụ VNPay) cập nhật trạng thái order khi partner trả về.

## 5. Chi tiết Voucher / Promotion (logic chính)
- Mục tiêu: kiểm tra voucher và tính discount: xem code, active, thời hạn, minOrderAmount, maxUsage, type.
- Loại voucher: `PERCENT`, `FIXED_AMOUNT`, `FREESHIP`.
- Tóm tắt thuật toán (như trong `PromotionServiceImpl`):
  1. Chuẩn hoá code (trim, uppercase, remove spaces).
  2. Tìm Promotion theo code (case-insensitive).
  3. Kiểm tra: `isActive`, `startTime <= now <= endTime`, `currentUsage < maxUsage`, `subtotal >= minOrderAmount`.
  4. Nếu `FREESHIP`: discount = shippingFee (mặc định code dùng 25000 trong logic hiện tại).
  5. Nếu `FIXED_AMOUNT`: discount = promotion.percent (trong DB trường này dùng lưu số tiền trong trường hợp FIXED).
  6. Nếu `PERCENT`: discount = round(subtotal * percent/100), capped bởi `maxDiscountAmount` nếu có.
  7. Trả `Map` chứa: code, name, type, percent, discountAmount, finalPrice, formatted strings.
- Files tham khảo: [backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java](backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java) và [backend/src/main/java/com/example/promotion/controller/PromotionController.java](backend/src/main/java/com/example/promotion/controller/PromotionController.java).

### Vấn đề cần lưu ý (promotion)
- Shipping fee hiện hard-coded trong `PromotionServiceImpl` — tốt nhất đưa vào cấu hình.
- `incrementUsage` hiện fetch entity -> set -> save: có race condition khi nhiều người dùng dùng voucher cùng lúc. Giải pháp:
  - Thêm `@Version` (optimistic locking) vào `Promotion` entity để detect conflict.
  - Hoặc sử dụng câu lệnh SQL/JPQL nguyên tử: `UPDATE promotion SET current_usage = current_usage + 1 WHERE id = :id AND (max_usage IS NULL OR current_usage < max_usage)` (sử dụng `@Modifying @Query`) và kiểm tra số hàng cập nhật.

## 6. Upload ảnh (product images)
- Endpoint upload: `POST /api/products/upload-image` (multipart). Xử lý lưu file qua `ProductImageStorageService` và trả `imageUrl`.
- Phục vụ ảnh: `GET /api/products/images/{fileName}` tạo `UrlResource` từ path và set content-type + cache-control.
- Kiểm tra: chống path traversal, kiểm tra loại file (MIME), giới hạn kích thước (config: `spring.servlet.multipart.max-file-size` và `app.upload.*-max-size-bytes`).

## 7. DB & migration
- Flyway dependency có trong `pom.xml` nhưng `spring.flyway.enabled=false` (theo `application.properties`). Project hiện dùng `spring.jpa.hibernate.ddl-auto=update`.
- Lưu ý: `ddl-auto=update` tiện cho dev nhưng không nên dùng production. Nên bật Flyway hoặc Liquibase trong production và duy trì migration scripts.

## 8. Rate limiting & ops
- `bucket4j` được thêm làm dependency — thường cấu hình ở filter/interceptor để giới hạn số request/khách theo IP hoặc token.

## 9. Frontend: luồng auth & API
- `axiosClient.js` cài interceptor để attach token và xử lý refresh token khi cần.
- `ProtectedRoute` / `RequireAdmin` bảo vệ route dựa trên auth state.
- State: `zustand` stores (cartStore, ordersStore...) chứa trạng thái UI/khởi tạo cart client-side.

## 10. Error handling
- Có `GlobalExceptionHandler` (RestControllerAdvice) để map `BusinessException`, `ResourceNotFoundException` sang HTTP status rõ ràng và trả `ApiResponse` chuẩn.

## 11. Kiểm thử & Debug
- Unit test: test service logic, repository bằng H2 in-memory hoặc cấu hình test DB.
- Integration test: MockMvc cho controller, test authentication, role-based access.

## 12. Những câu hỏi giảng viên thường hỏi (và trả lời ngắn gọn)
1. Hỏi: `JWT implemented như thế nào?`
   - Trả lời: Sau login server sinh access + refresh token; frontend lưu token; axios interceptor attach `Authorization` header; backend có filter/Provider verify token và set `Authentication` trong SecurityContext.
2. Hỏi: `Làm sao bảo vệ tài nguyên thuộc về user khác?`
   - Trả lời: Dùng `@PreAuthorize` để kiểm soát role + `AccessControlService` để xác minh ownership trước khi thao tác.
3. Hỏi: `Voucher tính toán như thế nào?`
   - Trả lời: Kiểm tra trạng thái voucher, thời hạn, minOrder, maxUsage; tuỳ `type` tính giảm: percent (với cap), fixed amount, freeship (trừ shipping fee).
4. Hỏi: `Làm sao tránh race condition khi tăng `currentUsage` của voucher?`
   - Trả lời: Dùng optimistic locking (`@Version`) hoặc cập nhật nguyên tử trong DB (`UPDATE ... SET current_usage = current_usage + 1 WHERE ...`) để tránh oversell.
5. Hỏi: `Checkout có transaction thế nào?`
   - Trả lời: Business logic tạo order + giảm tồn kho nên chạy trong một transaction (`@Transactional`) để rollback khi thất bại.
6. Hỏi: `File upload có vấn đề gì về bảo mật?`
   - Trả lời: Cần validate file type/size, sanitize file name, tránh path traversal, set quyền truy cập và cache headers.
7. Hỏi: `Tại sao Flyway có mà disabled?`
   - Trả lời: Có thể dev muốn dùng `hibernate.ddl-auto=update` cho nhanh; production cần bật Flyway và duy trì migration scripts.
8. Hỏi: `Làm sao test API có auth?`
   - Trả lời: Tạo test user seed role, gọi `/auth/login` lấy token, attach header `Authorization` trong test (MockMvc hoặc TestRestTemplate).
9. Hỏi: `Gợi ý tối ưu hoá performance cho product listing?`
   - Trả lời: Thêm pagination, indexing DB, caching (Redis) cho danh sách không thay đổi thường xuyên, tránh N+1 bởi `fetch` strategy và JOIN fetch.
10. Hỏi: `Cách xử lý lỗi từ VNPay callback?`
   - Trả lời: Verify signature (hash secret) trước khi cập nhật order status; xử lý idempotent với transaction / check trạng thái hiện tại.

## 13. Đoạn code gợi ý (increment usage nguyên tử)
```
// PromotionRepository.java
@Modifying
@Query("UPDATE Promotion p SET p.currentUsage = p.currentUsage + 1 WHERE p.code = :code AND (p.maxUsage IS NULL OR p.currentUsage < p.maxUsage)")
int incrementUsageIfAvailable(@Param("code") String code);

// Service usage
int updated = promotionRepository.incrementUsageIfAvailable(code);
if (updated == 0) {
  throw new BusinessException("VOUCHER_EXHAUSTED", "Voucher da het luot su dung");
}
```

## 14. Tài liệu tham khảo nhanh (mở để đọc code)
- `backend/pom.xml` — dependencies, plugin
- [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties)
- [backend/src/main/java/com/example/auth/controller/AuthController.java](backend/src/main/java/com/example/auth/controller/AuthController.java)
- [backend/src/main/java/com/example/cart/controller/CartController.java](backend/src/main/java/com/example/cart/controller/CartController.java)
- [backend/src/main/java/com/example/order/controller/OrderController.java](backend/src/main/java/com/example/order/controller/OrderController.java)
- [backend/src/main/java/com/example/product/controller/ProductController.java](backend/src/main/java/com/example/product/controller/ProductController.java)
- [backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java](backend/src/main/java/com/example/promotion/service/PromotionServiceImpl.java)
- [frontend/src/api/axiosClient.js](frontend/src/api/axiosClient.js)
- [frontend/src/store/cartStore.js](frontend/src/store/cartStore.js)

---
Nếu bạn muốn, tôi có thể:
- Sinh 10–20 câu hỏi phỏng vấn (sát nội dung project) để bạn luyện trả lời miệng; hoặc
- Bổ sung ví dụ request/response cho các endpoint chính vào `docs/PRESENTATION.md`.
