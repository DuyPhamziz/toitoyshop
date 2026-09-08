# 🛒 ToyToiShop — Full-Stack E-Commerce Platform

![Java](https://img.shields.io/badge/Java-17%2B-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen?logo=springboot)
![React](https://img.shields.io/badge/React-19.0-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-6.0-purple?logo=vite)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue?logo=postgresql)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

**ToyToiShop** là một hệ thống thương mại điện tử Full-Stack chuyên biệt cho ngành hàng đồ chơi, mô hình sưu tầm (Anime Collectibles & Figures). Dự án được thiết kế chuẩn kiến trúc enterprise với backend RESTful API chắc chắn trên **Spring Boot 3**, giao diện hiện đại **React 19 + Vite**, tích hợp cổng thanh toán trực tuyến (**VNPay & VietQR**), hệ thống gợi ý sản phẩm thông minh bằng thuật toán **FP-Growth**, phân quyền đa cấp (**RBAC**) và quy trình xử lý đơn hàng/kho vận hoàn chỉnh.

---

## 📋 Mục Lục

- [Công Nghệ Sử Dụng](#-công-nghệ-sử-dụng)
- [Tính Năng Nổi Bật](#-tính-năng-nổi-bật)
- [Cấu Trúc Dự Án](#-cấu-trúc-dự-án)
- [Yêu Cầu Môi Trường](#-yêu-cầu-môi-trường)
- [Hướng Dẫn Cài Đặt & Chạy Dự Án](#-hướng-dẫn-cài-đặt--chạy-dự-án)
  - [1. Cấu Hình Cơ Sở Dữ Liệu](#1-cấu-hình-cơ-sở-dữ-liệu)
  - [2. Khởi Động Backend (Spring Boot)](#2-khởi-động-backend-spring-boot)
  - [3. Khởi Động Frontend (React)](#3-khởi-động-frontend-react)
- [Tài Khoản Mẫu & Seed Data](#-tài-khoản-mẫu--seed-data)
- [Kiểm Thử & Đảm Bảo Chất Lượng](#-kiểm-thử--đảm-bảo-chất-lượng)
- [Tài Liệu API Endpoints](#-tài-liệu-api-endpoints)
- [Bảo Mật & Khuyến Nghị Production](#-bảo-mật--khuyến-nghị-production)

---

## 🛠 Công Nghệ Sử Dụng

### Backend Ecosystem
- **Core Framework**: Java 17+ / Spring Boot 3.2.5
- **Security & Auth**: Spring Security 6, JWT (JSON Web Tokens), BCrypt Password Hashing, Custom Rate Limiting Filter.
- **Database & Migration**: PostgreSQL, Spring Data JPA / Hibernate, **Flyway Database Migration** (phiên bản V1 đến V30).
- **Machine Learning / AI**: FP-Growth Recommendation Algorithm (Khai phá tập mục thường xuyên & quy luật kết hợp sản phẩm).
- **Communication & Export**: Spring Mail (STMP / HTML Email System), Apache POI (Xuất file báo cáo Excel / CSV UTF-8 BOM).

### Frontend Ecosystem
- **Core Library**: React 19, Vite.
- **UI & Styling**: Tailwind CSS, Lucide React Icons, Framer Motion, Recharts / Chart.js.
- **State Management & Routing**: React Router v6, Context API / Redux Toolkit.
- **HTTP Client**: Axios với Interceptors tự động đính kèm JWT và làm mới Token.

---

## ✨ Tính Năng Nổi Bật

### 🧑‍💻 Dành Cho Khách Hàng (Customer)
* **Khám Phá Catalog**: Lọc sản phẩm đa tiêu chí (danh mục, khoảng giá, trạng thái tồn kho, khuyến mãi), hỗ trợ **Autocomplete Search Suggestions** tức thì.
* **Chi Tiết Sản Phẩm & Biến Thể**: Quản lý nhiều phiên bản sản phẩm (màu sắc, kích thước, độ hiếm), đếm ngược thời gian **Flash Sale**.
* **Giỏ Hàng & Checkout**: Áp mã voucher giảm giá, tự động tính phí vận chuyển, khóa kho chống race-condition bằng Pessimistic Lock.
* **Đa Dạng Phương Thức Thanh Toán**:
  - **VNPay Sandbox**: Tích hợp mã hóa SHA256 chống Price Tampering.
  - **VietQR**: Sinh mã QR chuyển khoản ngân hàng động (chính xác số tiền & cú pháp nội dung đơn).
  - **COD**: Thanh toán khi nhận hàng.
* **Gợi Ý Sản Phẩm Thông Minh**: Đề xuất sản phẩm mua kèm dựa trên thuật toán FP-Growth từ lịch sử đơn hàng.
* **Quản Lý Cá Nhân**: Theo dõi lịch sử đơn hàng, yêu cầu đổi/trả hàng (**RMA - Return Request**), đánh giá & bình luận sản phẩm, yêu thích (Wishlist).
* **Bảo Mật Tài Khoản**: Quên/đặt lại mật khẩu bằng mã OTP 6 chữ số gửi qua Email.

### 🛡️ Dành Cho Nhân Viên & Quản Trị Viên (Staff & Admin)
* **Dashboard Thống Kê Real-time**: Thống kê doanh thu (theo ngày/tháng/năm), số lượng đơn hàng, người dùng mới, biểu đồ tăng trưởng.
* **Quản Lý Catalog & Biến Thể**: Thêm/sửa/xóa sản phẩm, danh mục, upload ảnh biến thể, quản lý banner quảng cáo.
* **Quản Lý Đơn Hàng & Quy Trình Trạng Thái**: `PENDING` ➔ `CONFIRMED` ➔ `PROCESSING` ➔ `SHIPPED` ➔ `DELIVERED` ➔ `COMPLETED` / `CANCELLED`.
* **Quản Lý Tồn Kho & Nhập Hàng**: Phiên phiếu nhập kho (Stock Receipt), nhà cung cấp (Supplier), cảnh báo sản phẩm sắp hết hàng.
* **Khuyến Mãi & Voucher**: Cấu hình chương trình giảm giá, mã Voucher theo phần trăm hoặc số tiền cố định.
* **Xuất Báo Cáo Chuyên Nghiệp**: Xuất dữ liệu đơn hàng, danh sách sản phẩm và báo cáo bán hàng ra file **Excel (.xlsx)** hoặc **CSV (UTF-8 BOM)**.
* **Quản Lý Người Dùng & Phân Quyền (RBAC)**: Quản lý danh sách tài khoản, khóa/mở khóa người dùng, phân quyền vai trò `ROLE_ADMIN`, `ROLE_STAFF`, `ROLE_CUSTOMER`.

---

## 📁 Cấu Trúc Dự Án

```text
toytoishop/
├── backend/                        # Spring Boot Web API
│   ├── src/main/java/com/example/
│   │   ├── admin/                  # Báo cáo, Analytics, Xuất file Excel
│   │   ├── auth/                   # Đăng ký, Đăng nhập, OTP Quên mật khẩu
│   │   ├── cart/                   # Xử lý giỏ hàng
│   │   ├── category/               # Danh mục sản phẩm
│   │   ├── common/                 # Utilities, Exception Handler, Base DTO
│   │   ├── email/                  # Service gửi Email HTML
│   │   ├── inventory/              # Quản lý kho & Phiếu nhập
│   │   ├── notification/           # Thông báo hệ thống
│   │   ├── order/                  # Xử lý đơn hàng & Đổi trả
│   │   ├── payment/                # Thanh toán VNPay & VietQR
│   │   ├── product/                # Sản phẩm & Biến thể
│   │   ├── promotion/              # Mã giảm giá & Flash Sale
│   │   ├── recommendation/         # Engine gợi ý sản phẩm (FP-Growth)
│   │   ├── review/                 # Đánh giá & Bình luận
│   │   └── security/               # Spring Security, JWT & Rate Limit
│   └── src/main/resources/
│       ├── application.properties  # Cấu hình ứng dụng chính
│       └── db/migration/           # Flyway SQL Migration (V1 -> V30)
│
├── frontend/                       # React 19 Client SPA
│   ├── src/
│   │   ├── assets/                 # Hình ảnh & Media
│   │   ├── components/             # UI Components tái sử dụng
│   │   ├── features/               # Modules chức năng (auth, admin, customer)
│   │   ├── pages/                  # Các trang ứng dụng
│   │   ├── services/               # API Calls & Axios Client
│   │   └── routers/                # React Router v6 Configuration
│   └── vite.config.js              # Cấu hình Vite Build & Proxy
│
└── uploads/                        # Thư mục lưu trữ ảnh tải lên local
```

---

## 💻 Yêu Cầu Môi Trường

Trước khi bắt đầu, hãy đảm bảo hệ thống của bạn đã cài đặt các công cụ sau:

- **Java Development Kit (JDK)**: 17 hoặc 21
- **Node.js**: >= 20.x
- **npm**: >= 10.x
- **Database**: PostgreSQL >= 14.x
- **Build Tool**: Maven (đã tích hợp Maven Wrapper `./mvnw`)

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### 1. Cấu Hình Cơ Sở Dữ Liệu

Mở PostgreSQL CLI hoặc PgAdmin và tạo một database mới:

```sql
CREATE DATABASE toytoishop_db;
```

### 2. Khởi Động Backend (Spring Boot)

1. Di chuyển vào thư mục `backend`:
   ```bash
   cd backend
   ```

2. Tạo file cấu hình môi trường `.env` từ file mẫu `.env.example` (nếu có) hoặc kiểm tra file `src/main/resources/application.properties`. Các thông số cơ bản:
   ```properties
   DB_URL=jdbc:postgresql://localhost:5432/toytoishop_db
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   SERVER_PORT=8080
   JWT_SECRET=0123456789012345678901234567890101234567890123456789012345678901
   ```

3. Chạy ứng dụng Backend (Flyway sẽ tự động chạy các SQL Migration V1➔V30 để khởi tạo bảng và dữ liệu mẫu):
   - **Windows (PowerShell/CMD)**:
     ```powershell
     .\mvnw.cmd spring-boot:run
     ```
   - **Linux / macOS**:
     ```bash
     ./mvnw spring-boot:run
     ```

=> Backend API sẵn sàng tại: `http://localhost:8080/api`

### 3. Khởi Động Frontend (React)

1. Mở cửa sổ Terminal mới và di chuyển vào thư mục `frontend`:
   ```bash
   cd frontend
   ```

2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```

3. Kiểm tra file `.env` tại thư mục `frontend/`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

4. Khởi động Development Server:
   ```bash
   npm run dev
   ```

=> Ứng dụng Frontend sẵn sàng tại: `http://localhost:5173`

---

## 🔑 Tài Khoản Mẫu & Seed Data

Hệ thống đã tự động bổ sung dữ liệu khởi tạo (Seed Data) thông qua các file Flyway Migration. Bạn có thể đăng nhập bằng các tài khoản mẫu sau:

| Vai trò | Email / Username | Mật khẩu mặc định | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@toytoishop.com` / `admin` | `admin123` | Quản trị toàn bộ hệ thống, xem báo cáo, phân quyền, xuất Excel |
| **Staff** | `staff@toytoishop.com` / `staff` | `staff123` | Quản lý sản phẩm, tồn kho, duyệt đơn hàng, phản hồi đánh giá |
| **Customer**| `user@gmail.com` / `customer` | `user123` | Mua hàng, xem sản phẩm, đánh giá, yêu cầu đổi trả |

*(Lưu ý: Bạn cũng có thể tự đăng ký tài khoản Khách hàng mới trực tiếp tại trang web)*

---

## 🧪 Kiểm Thử & Đảm Bảo Chất Lượng

Dự án đi kèm bộ testcases tự động bao phủ các luồng nghiệp vụ quan trọng từ Security, RBAC, Pessimistic Locking cho tới thuật toán FP-Growth.

### Chạy Backend Integration & Unit Tests
```bash
cd backend
./mvnw test
```
*Kết quả:* **86/86 testcases PASSED** (0 failure, 0 error).

### Kiểm Tra Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```

---

## 🌐 Tài Liệu API Endpoints chính

| Method | Endpoint | Mô tả | Quyền truy cập |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Đăng nhập lấy JWT Access Token | Public |
| `POST` | `/api/auth/register` | Đăng ký tài khoản Khách hàng | Public |
| `POST` | `/api/auth/forgot-password` | Gửi mã OTP khôi phục mật khẩu qua Email | Public |
| `GET` | `/api/products` | Lấy danh sách sản phẩm (có lọc & phân trang) | Public |
| `GET` | `/api/products/search/suggestions` | Autocomplete gợi ý sản phẩm | Public |
| `POST` | `/api/cart/items` | Thêm sản phẩm vào giỏ hàng | Customer |
| `POST` | `/api/orders` | Đặt hàng & Khóa kho | Customer |
| `POST` | `/api/orders/{id}/return` | Gửi yêu cầu Đổi / Trả hàng | Customer |
| `GET` | `/api/recommendations/user/{userId}` | Lấy gợi ý sản phẩm theo FP-Growth | Customer |
| `GET` | `/api/admin/analytics/summary` | Thống kê KPI báo cáo tổng quan | Admin / Staff |
| `GET` | `/api/admin/analytics/revenue` | Báo cáo doanh thu chi tiết | Admin / Staff |
| `GET` | `/api/admin/reports/orders/export` | Xuất danh sách đơn hàng ra file Excel/CSV | Admin |

---

## 🔒 Bảo Mật & Khuyến Nghị Production

1. **Biến Môi Trường (Environment Variables)**: Không commit file `.env` chứa mật khẩu Database hoặc Secret Key lên Git.
2. **JWT Secret**: Đổi giá trị `JWT_SECRET` thành chuỗi ngẫu nhiên có độ dài tối thiểu 64 ký tự trước khi deploy lên môi trường thật.
3. **Cổng Thanh Toán**: Chuyển các thông số `VNPAY_TMN_CODE` và `VNPAY_HASH_SECRET` từ Sandbox sang tài khoản doanh nghiệp thực tế.
4. **CORS Configuration**: Giới hạn danh sách domain được phép truy cập trong `cors.allowed-origins` tại `application.properties`.

---

© 2026 **ToyToiShop Team**. Built with ❤️ using Spring Boot & React.
