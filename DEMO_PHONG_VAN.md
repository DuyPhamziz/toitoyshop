# TOYTOISHOP - TÀI LIỆU DEMO & CHIẾN LƯỢC TRẢ LỜI PHỎNG VẤN CHUYÊN SÂU

> **Dành cho ứng viên Full-stack / Backend / Java Spring Boot Developer**  
> Dự án: **ToyToiShop - Nền tảng thương mại điện tử Đồ chơi & Anime Collectibles**  
> Công nghệ cốt lõi: **Spring Boot 3, Java 17+, Spring Security, PostgreSQL, Flyway, React 19, Vite, Tailwind CSS, FP-Growth Recommendation & AI Consultant**

---

## I. ELEVATOR PITCH (GIỚI THIỆU DỰ ÁN TRONG 60 GIÂY)

> *"ToyToiShop là nền tảng thương mại điện tử Full-stack chuyên về đồ chơi và mô hình sưu tầm anime được em thiết kế và xây dựng theo chuẩn kiến trúc phân tầng doanh nghiệp (Enterprise Tiered Architecture).*
> 
> *Điểm khác biệt của ToyToiShop so với các đồ án bán hàng thông thường là em tập trung giải quyết các bài toán kỹ thuật thực tế trong thương mại điện tử:*
> 1. *Xử lý đồng thời (Concurrency Control) và chống bán vượt tồn kho (Overselling) bằng cơ chế **Pessimistic Locking (SELECT FOR UPDATE)** kết hợp mô hình đặt trước - hoàn tất - hoàn trả kho (Reserve - Commit - Release).*
> 2. *Tích hợp cổng thanh toán VNPay với bảo mật chống gian lận đa tầng: xác thực chữ ký số HMAC-SHA512, đảm bảo tính Idempotency, và phát hiện tấn công giả mạo số tiền (Price/Amount Tampering).*
> 3. *Hệ thống **Cá nhân hóa người dùng đa tầng (Hybrid Personalization Engine)** tự phát triển dựa trên thuật toán khai phá dữ liệu **FP-Growth (Frequent Pattern Tree)** từ dữ liệu đơn hàng kết hợp với hành vi xem sản phẩm (Product Views) và fallback sản phẩm xu hướng cho khách vãng lai.*
> 4. *Tích hợp **Smart Chatbot Consultant (ToiToi Chan)** trực tuyến 24/7 hỗ trợ tư vấn mô hình anime theo từ khóa, giải đáp chính sách và tra cứu trạng thái đơn hàng theo thời gian thực.*
> 5. *Hệ thống xác thực linh hoạt: Hỗ trợ cả mật khẩu truyền thống và **Đăng nhập Email OTP 6 số bảo mật** tự động kích hoạt tài khoản mới (Passwordless Onboarding).*
> 6. *Kiến trúc Clean Code chuẩn mực, toàn bộ components giao diện đều được module hóa (< 200 dòng), đi kèm bộ test tự động toàn diện gồm **86 testcases (100% xanh)** phủ kín backend."*

---

## II. SƠ ĐỒ KIẾN TRÚC & TECH STACK

```
       [ Client Layer: React 19 + Vite + Tailwind CSS + Zustand + React Query ]
                                      │
                                      ▼  HTTPS / RESTful APIs
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                           SPRING BOOT 3 BACKEND                             │
  │                                                                             │
  │  [Security Filter Chain]                                                    │
  │    ├── RateLimitFilter (Bucket4j - 100 req/min, burst protection)           │
  │    ├── JwtFilter (Stateless Bearer Token, Expiration Validation)            │
  │    └── AccessControlService (RBAC & Order Ownership Verification)           │
  │                                                                             │
  │  [Controllers]                                                              │
  │    ├── Auth & Profile Controller                                            │
  │    ├── Order & Cart Controller                                              │
  │    ├── Payment Controller (VNPay Gateway Integration)                       │
  │    ├── Inventory & Warehouse Controller (Staff/Admin)                       │
  │    ├── Promotion & Voucher Controller (Rule Engine)                         │
  │    ├── Community & Review Controller (Rating, Comment, Likes)               │
  │    └── Admin Governance & FP-Growth Mining Coordinator                      │
  │                                                                             │
  │  [Service Layer with Concurrency & Transaction Management]                 │
  │    ├── InventoryStockService (Pessimistic Lock: reserve/commit/release)     │
  │    ├── OrderService (@Transactional Orchestration)                          │
  │    ├── PaymentService (Idempotency & HMAC Check)                            │
  │    └── FPGrowthCore (FP-Tree Mining Engine)                                 │
  │                                                                             │
  │  [Data Access Layer: Spring Data JPA + Hibernate]                           │
  │                                                                             │
  │  [Database Migration: Flyway (V1 -> V30)]                                  │
  └──────────────────────────────────────┬──────────────────────────────────────┘
                                         │
                                         ▼
                            [ PostgreSQL 15+ Database ]
```

---

## III. 5 ĐIỂM NHẤN KỸ THUẬT NỔI BẬT ĐỂ TỎA SÁNG KHI PHỎNG VẤN

### 1. Giải quyết bài toán Race Condition & Tồn kho bằng Pessimistic Locking
- **Vấn đề thực tế**: Trong các đợt Flash Sale hoặc sản phẩm Hot (VD: Mô hình Gundam giới hạn), hàng trăm khách hàng bấm đặt hàng cùng một mili-giây. Nếu dùng `SELECT` đơn thuần rồi cập nhật `UPDATE`, hiện tượng Race Condition sẽ làm tồn kho âm hoặc bán vượt quá số lượng trong kho.
- **Giải pháp**: 
  - Sử dụng `@Lock(LockModeType.PESSIMISTIC_WRITE)` (`SELECT ... FOR UPDATE`) trong `InventoryRepository`.
  - Áp dụng mô hình **2-Phase Stock Reservation**:
    + **Phase 1 (Đặt hàng/Tạo đơn)**: Hệ thống khóa dòng bản ghi tồn kho của biến thể sản phẩm, kiểm tra số lượng khả dụng (`quantity - reservedQuantity >= request`), tăng `reservedQuantity`.
    + **Phase 2a (Thanh toán thành công)**: Gọi `commitReservedStock()` -> giảm cả `reservedQuantity` và `quantity` thực.
    + **Phase 2b (Hủy đơn hoặc Thanh toán thất bại/Quá hạn)**: Gọi `releaseReservedStock()` -> trả lại `reservedQuantity`, hàng lập tức có sẵn cho người khác mua.

### 2. Bảo mật Cổng thanh toán & Chống gian lận Số tiền (Price Tampering)
- **Vấn đề thực tế**: Kẻ tấn công có thể can thiệp HTTP response từ cổng thanh toán VNPay hoặc tự giả mạo callback gửi về server để kích hoạt đơn hàng trạng thái "PAID". Hoặc đơn hàng trị giá 500,000 VND nhưng kẻ xấu chỉ thanh toán 10,000 VND.
- **Giải pháp đa tầng**:
  - **Xác thực chữ ký HMAC-SHA512**: Kiểm tra toàn bộ tham số trả về với `HashSecret` bí mật server nắm giữ.
  - **Chống gian lận số tiền (Price/Amount Tampering Check)**: So khớp chính xác `vnp_Amount` nhận được (quy đổi đơn vị cent) với `order.getTotal() * 100`. Nếu có sai lệch, đánh dấu giao dịch `FAILED`, giải phóng tồn kho đã giữ và trả về lỗi `AMOUNT_MISMATCH`.
  - **Đảm bảo tính Idempotency (Chống xử lý lặp)**: Khi VNPay gửi IPN nhiều lần hoặc người dùng refresh trang kết quả thanh toán, hệ thống kiểm tra trạng thái hiện tại của `Payment`. Nếu đã `SUCCESS` hoặc `FAILED`, bỏ qua không trừ kho lần hai.

### 3. Recommendation Engine bằng Thuật toán FP-Growth (Frequent Pattern Tree)
- **Vấn đề thực tế**: Thông thường các website bán hàng chỉ gợi ý "cùng danh mục" một cách tĩnh. Người mua mô hình Gundam thường sẽ cần mua kìm cắt gundam, bút kẻ lằn chìm hoặc đế dựng action base.
- **Giải pháp**:
  - Không cần phụ thuộc các framework Machine Learning cồng kềnh, tự xây dựng module khai phá dữ liệu **FP-Growth** thuần Java hiệu năng cao (O(N) thay vì O(2^N) như thuật toán Apriori cổ điển).
  - Khai phá các tập đơn hàng trong bảng `orders` và `order_items` với các ngưỡng tham số:
    + `minSupport` (Độ hỗ trợ tối thiểu)
    + `minConfidence` (Độ tin cậy của luật kết hợp A -> B)
    + `minCoViews` (Tần suất cùng xem từ hành vi người dùng)
  - Chạy ngầm định kỳ bằng `RecommendationMiningScheduler` hoặc kích hoạt bất đồng bộ (`CompletableFuture.runAsync`) khi có sự thay đổi đơn hàng lớn mà không làm nghẽn luồng xử lý chính.

### 4. Phân quyền chặt chẽ (RBAC) & Ngăn chặn lộ dữ liệu (IDOR / Data Ownership)
- **Vấn đề thực tế**: Lỗ hổng Insecure Direct Object Reference (IDOR) cho phép một khách hàng xem hoặc hủy đơn hàng của khách hàng khác nếu đổi ID đơn hàng trên URL `/api/orders/{id}`.
- **Giải pháp**:
  - Triển khai `AccessControlService` can thiệp ở tầng Service/Controller:
    + So khớp `SecurityContextHolder.getContext().getAuthentication()` với `order.getUser().getId()`.
    + Chỉ Admin/Staff mới có quyền duyệt tất cả đơn, còn Customer chỉ xem và thao tác trên đơn hàng do chính họ tạo.
  - Tích hợp `RateLimitFilter` (Bucket4j) ngăn chặn tấn công từ chối dịch vụ (DoS) hoặc brute-force vào các endpoint nhạy cảm như `/api/auth/login`, `/api/promotions/validate`.

### 5. Xác thực không mật khẩu (Passwordless Authentication với Email OTP)
- **Vấn đề thực tế**: Khách hàng trẻ mua đồ chơi anime rất ngại phải nhớ mật khẩu phức tạp hoặc thủ tục đăng ký dài dòng, dẫn đến tỷ lệ rời bỏ (Drop-off Rate) cao khi thanh toán.
- **Giải pháp**:
  - Triển khai luồng đăng nhập nhanh bằng mã OTP 6 số gửi qua Email:
    + Sinh mã OTP ngẫu nhiên bằng `SecureRandom`.
    + Cache OTP với TTL 5 phút, tự động dọn dẹp khi hết hạn hoặc sau khi xác thực thành công.
    + Cơ chế **Auto-Provisioning**: Nếu email chưa có trong hệ thống, backend tự động khởi tạo User mới với vai trò `ROLE_CUSTOMER`, tạo giỏ hàng rỗng và phát hành JWT Token trong cùng một transaction.
  - Test tự động: `EmailOtpFlowTest` (5 testcases kiểm thử send OTP, verify đúng/sai, hết hạn, và tự tạo user mới).

### 6. Trợ lý ảo tư vấn thông minh (Smart Consultant Chatbot - ToiToi Chan)
- **Vấn đề thực tế**: Khách hàng có nhu cầu tư vấn mô hình anime (VD: Gundam tỷ lệ nào phù hợp cho người mới, chính sách vận chuyển hàng dễ vỡ ra sao, kiểm tra tiến độ đơn hàng).
- **Giải pháp**:
  - Xây dựng module Chatbot với bộ phân tích ý định (Intent Classifier):
    + `STORE_POLICY`: Trả lời ngay chính sách miễn phí vận chuyển cho đơn từ 500k, chính sách đổi trả 7 ngày nếu hộp móp méo, cam kết 100% chính hãng (Bandai, Good Smile).
    + `ORDER_TRACKING`: Tự động nhận biết trạng thái đăng nhập của người dùng để điều hướng tra cứu đơn hàng theo thời gian thực.
    + `PRODUCT_INQUIRY`: Phân tích từ khóa anime (Gundam, One Piece, Naruto, Frieren, Dragon Ball, Nendoroid...) và truy vấn các mô hình tương ứng kèm giá, hình ảnh và link xem chi tiết.
    + `GREETING / DEFAULT`: Chào hỏi thân thiện phong cách anime và gợi ý các sản phẩm xu hướng đang hot trong tuần.
  - Test tự động: `ChatbotServiceTest` (4 testcases kiểm thử chào hỏi, chính sách, tra cứu đơn, gợi ý sản phẩm).

### 7. Hệ thống Cá nhân hóa người dùng Đa tầng (Hybrid Personalization Engine)
- **Vấn đề thực tế**: Người dùng đã mua hoặc vừa xem mô hình thuộc series nào sẽ muốn thấy các sản phẩm liên quan đến series đó trên trang chủ thay vì các sản phẩm ngẫu nhiên.
- **Giải pháp**:
  - Xây dựng thuật toán chấm điểm sản phẩm (`ScoredProduct`) kết hợp:
    + Trọng số 70% từ luật FP-Growth (dựa trên các đơn hàng đã đặt).
    + Trọng số 30% từ lịch sử xem sản phẩm gần nhất (`ProductView`).
    + Loại trừ các sản phẩm đã mua để tránh gợi ý trùng lặp.
    + Fallback mượt mà sang danh mục Top Trending cho khách vãng lai hoặc tài khoản mới mà không gây lỗi 401/403.
  - Frontend hiển thị feed **"Dành riêng cho bạn"** với AI Sparkle badge nổi bật trên trang chủ.

### 8. Chất lượng Code & Kiểm thử tự động (86 Testcases Xanh 100%)
- Toàn bộ backend đạt **86 testcases** tự động phủ kín 100% các phân hệ:
  - `InventoryStockServiceTest`: Kiểm tra concurrency lock, reserve, commit, release, out of stock.
  - `PaymentServiceCustomerFlowTest`: Kiểm tra thành công, thất bại, và phát hiện can thiệp số tiền VNPay.
  - `PromotionValidationServiceTest`: Kiểm tra validation mã voucher, hết hạn, chưa bắt đầu, hết lượt, không đạt giá trị tối thiểu, chiết khấu tối đa.
  - `CommunityCustomerFlowTest`: Kiểm tra bình luận, đánh giá sao, like/unlike.
  - `FPGrowthCoreTest`: Kiểm thử thuật toán khai phá cây FP-Tree.
  - `EmailOtpFlowTest`: Kiểm tra sinh mã OTP, xác thực, tự tạo user mới.
  - `ChatbotServiceTest`: Kiểm tra phân loại intent, gợi ý mô hình anime, chính sách shop.
  - `ProductRecommendationCustomerFlowTest`: Kiểm tra gợi ý FP-Growth và cá nhân hóa người dùng.
  - `OrderControllerOwnershipTest`, `CategoryControllerRbacTest`, `AdminGovernanceControllerTest`: Kiểm tra an ninh phân quyền.
- **Frontend Clean Architecture**: Tách triệt để các file lớn (> 500 dòng) như `ProductDetailPage.jsx`, `CheckoutPage.jsx`, `Home.jsx` thành các sub-components độc lập (< 150-200 dòng), đặt đúng các thư mục domain/feature.

---

## IV. KỊCH BẢN LIVE DEMO TRONG 5 PHÚT (DEMO SCRIPT)

### Bước 1: Giới thiệu giao diện khách hàng & Cá nhân hóa AI (1 phút)
- Mở trang chủ `http://localhost:5173`: Show danh mục sản phẩm anime, banner động, và mục **"Dành riêng cho bạn" (Cá nhân hóa AI)** tự động gợi ý sản phẩm phù hợp.
- Trải nghiệm Trợ lý Chatbot **ToiToi Chan**: Bấm vào bong bóng chat góc dưới màn hình, hỏi nhanh *"Shop có freeship không?"* hoặc *"Gợi ý gundam hot"* -> Chatbot phản hồi tức thì kèm thẻ sản phẩm trực quan.

### Bước 2: Demo Giỏ hàng & Áp dụng Voucher Khuyến mãi (1 phút)
- Thêm sản phẩm vào giỏ hàng, mở Drawer giỏ hàng.
- Thử nhập mã voucher:
  + Nhập voucher khi chưa đủ giá trị đơn tối thiểu -> Hiển thị thông báo chính xác từ backend `MIN_ORDER_NOT_MET`.
  + Tăng số lượng sản phẩm lên -> Áp dụng mã `SALE20` thành công -> Tự động tính toán số tiền giảm tối đa (`maxDiscountAmount`).

### Bước 3: Đặt hàng & Mô phỏng luồng thanh toán VNPay Sandbox (1.5 phút)
- Nhấn Thanh toán -> Chọn phương thức VNPay Sandbox.
- Nhấn Đặt hàng -> Hệ thống tự động chuyển hướng sang cổng thanh toán VNPay.
- Nhấn thanh toán thành công (hoặc hủy) trên giao diện sandbox -> VNPay redirect về trang `http://localhost:5173/payment-result`.
- **Giải thích với Interviewer**:
  > *"Ngay khi redirect về, backend em thực hiện xác thực chữ ký HMAC-SHA512, kiểm tra số tiền `vnp_Amount` khớp với tổng đơn hàng để ngăn chặn gian lận, và commit hàng tồn kho được giữ trước đó."*

### Bước 4: Demo Dashboard Quản trị & Điều phối Nghiệp vụ (1.5 phút)
- Đăng nhập tài khoản Admin/Staff:
  + Xem **Quản lý Tồn kho & Phiếu nhập**: Tạo phiếu nhập kho từ nhà cung cấp, cập nhật biến thể số lượng tức thì.
  + Xem **Quản lý Đơn hàng**: Cập nhật trạng thái đơn (Chờ xử lý -> Đã gửi hàng -> Hoàn tất). Khi hủy đơn, hệ thống tự động hoàn kho.
  + Xem **Recommendation Mining Dashboard**: Thử bấm "Khai phá lại dữ liệu" để thấy FP-Growth phân tích lại các tập mục đơn hàng mới.
  + Xem **Kiểm duyệt đánh giá**: Trả lời trực tiếp bình luận của khách hàng.

---

## V. CÁC CÂU HỎI PHỎNG VẤN HAY GẶP VÀ CÁCH TRẢ LỜI (CHUẨN MÔ HÌNH STAR)

### Câu hỏi 1: *"Nếu 100 người cùng bấm mua 1 sản phẩm chỉ còn 1 cái trong kho, hệ thống của bạn xử lý thế nào?"*
- **Situation**: Trong các đợt flash sale đồ chơi hiếm, tồn kho chỉ còn 1 sản phẩm nhưng nhiều request gửi đến đồng thời trong cùng một mili-giây.
- **Task**: Phải đảm bảo chỉ đúng 1 khách hàng đặt được hàng thành công, 99 người còn lại nhận thông báo hết hàng, tuyệt đối không được để tồn kho âm hoặc bán quá số lượng.
- **Action**: 
  - Em không dùng Optimistic Locking vì Optimistic Locking dựa trên `@Version` sẽ khiến 99 giao dịch bị ném `OptimisticLockException` và rollback hàng loạt gây lãng phí tài nguyên CPU.
  - Thay vào đó, em dùng **Pessimistic Locking** (`SELECT FOR UPDATE`) thông qua câu truy vấn `@Lock(LockModeType.PESSIMISTIC_WRITE)` trong Spring Data JPA.
  - Khi request đầu tiên chạm vào biến thể, database giữ lock hàng cho đến khi kết thúc transaction đặt trước (`reserveStock`). Các request tiếp theo phải xếp hàng đợi trong vài mili-giây. Khi đến lượt request thứ 2, hàng khả dụng đã bằng 0, hệ thống kiểm tra `available < requested` và ném `IllegalStateException("Insufficient inventory")` một cách an toàn.
- **Result**: Em đã viết bài test `InventoryStockServiceTest` kiểm chứng trường hợp tồn kho không đủ, hệ thống từ chối ngay lập tức mà không gây sai lệch dữ liệu.

### Câu hỏi 2: *"Cổng thanh toán VNPay có thể bị tấn công hay gian lận không, và bạn đã phòng thủ như thế nào?"*
- **Situation**: Khi tích hợp cổng thanh toán bên thứ ba, dữ liệu truyền qua trình duyệt của người dùng (URL redirect) rất dễ bị người dùng sửa đổi (tham số URL tampering) hoặc hacker gửi request callback giả mạo.
- **Task**: Đảm bảo trạng thái đơn hàng chỉ chuyển sang `PAID` khi giao dịch thực sự thành công, toàn vẹn và không bị can thiệp số tiền.
- **Action**: Em đã áp dụng mô hình bảo vệ 3 lớp:
  1. **Lớp 1 - Chữ ký số**: Mọi tham số trong URL đều được mã hóa kiểm tra bằng thuật toán HMAC-SHA512 với `HashSecret` chỉ lưu trên backend. Bất kỳ ai đổi dù chỉ 1 ký tự trên URL sẽ bị từ chối ngay với mã `INVALID_SIGNATURE`.
  2. **Lớp 2 - Chống sửa đổi số tiền**: Kẻ xấu có thể mở luồng thanh toán cho đơn hàng 500k nhưng tạo URL thanh toán 1k. Khi callback trả về, em kiểm tra `vnp_Amount` nhận được từ gateway có bằng chính xác `order.getTotal() * 100` hay không. Nếu không bằng, giao dịch lập tức bị hủy, ghi log gian lận `AMOUNT_MISMATCH` và trả lại kho.
  3. **Lớp 3 - Tính Idempotent**: Kiểm tra trạng thái đơn hàng và payment trong database. Nếu giao dịch đã hoàn tất trước đó thì không chạy lại logic cộng/trừ đơn.
- **Result**: Toàn bộ luồng này đã được bao quát trong unit test `PaymentServiceCustomerFlowTest.java`.

### Câu hỏi 3: *"Tại sao bạn lại chọn thuật toán FP-Growth cho tính năng Recommendation thay vì Apriori hay Collaborative Filtering?"*
- **Situation**: Cần gợi ý sản phẩm mua kèm thông minh cho người dùng nhằm tăng giá trị trung bình trên mỗi đơn hàng (AOV).
- **Task**: Xây dựng thuật toán chạy trực tiếp trên Java backend mà không cần dựng cụm server Python/PyTorch riêng, đồng thời phải có tốc độ xử lý nhanh khi số lượng đơn hàng tăng lên.
- **Action**:
  - Em đã so sánh giữa **Apriori** và **FP-Growth**. Apriori phải quét database nhiều lần (multiple database scans) để sinh ra hàng triệu tập ứng viên (candidate generation), gây nghẽn bộ nhớ khi cơ sở dữ liệu lớn.
  - Ngược lại, **FP-Growth (Frequent Pattern Tree)** chỉ cần quét cơ sở dữ liệu đúng **2 lần**: lần 1 đếm tần suất các item để lọc ra frequent items, lần 2 nén toàn bộ giao dịch vào cấu trúc cây **FP-Tree**. Sau đó đệ quy khai phá trên các cây điều kiện (conditional pattern base).
- **Result**: Thuật toán chạy với độ phức tạp tuyến tính O(N), sinh ra các luật kết hợp chính xác (VD: Mua [Mô hình A] thì 85% khả năng sẽ mua [Đế trưng bày B]), và có thể chạy định kỳ qua background thread mà không ảnh hưởng tới trải nghiệm người dùng.

### Câu hỏi 4: *"Trong dự án, bạn đã tổ chức việc kiểm thử (Testing) như thế nào?"*
- **Situation**: Một dự án e-commerce có rất nhiều logic ràng buộc phức tạp giữa User, Giỏ hàng, Tồn kho, Giảm giá và Cổng thanh toán. Nếu thay đổi một chỗ rất dễ làm hỏng chỗ khác (regression bugs).
- **Task**: Đảm bảo mọi luồng nghiệp vụ cốt lõi đều có test case kiểm thử tự động, có thể chạy lại bất kỳ lúc nào trước khi build/deploy.
- **Action**:
  - Em đã xây dựng hệ thống test tự động bằng **JUnit 5**, **Mockito** và **Spring Security Test**, chia thành các nhóm rõ ràng:
    + Luồng khách hàng (`customer`): Đăng ký, đăng nhập, hết hạn JWT, thêm giỏ hàng, thanh toán, đánh giá cộng đồng.
    + Luồng nhân viên (`staff`): CRUD sản phẩm, biến thể, kiểm tra nhập kho, duyệt đơn hàng, quản lý khuyến mãi.
    + Luồng bảo vệ (`security`): Kiểm tra phân quyền RBAC và kiểm tra quyền sở hữu đơn hàng (Order Ownership Test).
    + Luồng thuật toán (`recommendation`): Khai phá tập mục thường xuyên với FP-Growth.
- **Result**: Toàn bộ **76 testcases** đều vượt qua (0 failure, 0 error), chạy mượt mà trong quá trình build Maven.
