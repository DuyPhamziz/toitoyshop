# Huong Dan Hieu Sau Du An Toytoishop (Phuc Vu Thuyet Trinh)

Tai lieu nay duoc viet theo kieu day hoc tu dau, de ban co the:
- Hieu du an van hanh nhu the nao (end-to-end)
- Hieu cong nghe su dung va ly thuyet dung sau
- Biet file nao la "trong tam" can doc ky
- Co khung thuyet trinh ro rang, dac biet phan FP-Growth

---

## 1. Du an nay giai quyet bai toan gi?
Toytoishop la he thong thuong mai dien tu gom:
- Frontend cho khach hang (xem san pham, gio hang, dat hang)
- Backoffice cho staff/admin (quan ly san pham, don hang, khuyen mai, bao cao, recommendation)
- Recommendation de goi y san pham dua tren lich su mua hang + hanh vi xem

Muc tieu nghiep vu:
1. Ban hang online
2. Quan ly van hanh noi bo
3. Ca nhan hoa trai nghiem nguoi dung

---

## 2. Kien truc tong the
## 2.1 Backend
- Nen tang: Spring Boot 3.2.5, Java 17
- Layer chinh:
  - Controller: nhan HTTP request
  - Service: business logic
  - Repository: truy van CSDL qua JPA/Hibernate
  - Entity: anh xa bang du lieu
- Bao mat: Spring Security + JWT + role-based access
- CSDL: PostgreSQL

File neo:
- backend/pom.xml
- backend/src/main/resources/application.properties
- backend/src/main/java/com/example/config/SecurityConfig.java
- backend/src/main/java/com/example/security/JwtFilter.java

## 2.2 Frontend
- Nen tang: React 19 + Vite
- Du lieu/API: axios
- Quan ly route: react-router-dom
- Quan ly state: AppContext + mot so store theo feature

File neo:
- frontend/package.json
- frontend/src/main.jsx
- frontend/src/App.jsx
- frontend/src/api/api.js
- frontend/src/routers/index.jsx
- frontend/src/routers/PrivateRoutes.jsx

---

## 3. Cong nghe su dung va ly thuyet can nam
## 3.1 Spring Boot
Ly thuyet:
- Inversion of Control (IoC): object duoc container tao va quan ly
- Dependency Injection: inject qua constructor (de test, de tach lop)

Trong du an:
- @Service, @RestController, @Repository duoc dung nhieu
- @RequiredArgsConstructor giup inject dependency gon

## 3.2 JPA/Hibernate
Ly thuyet:
- ORM: map class Java <-> bang DB
- Entity lifecycle: persist, update, detach, remove
- Transaction bao dam ACID cho thao tac nghiep vu

Trong du an:
- Khoi tao transaction o service (@Transactional)
- Truy van vua dung method name, vua dung @Query

Luu y quan trong cau hinh hien tai:
- spring.jpa.hibernate.ddl-auto dang de none
- spring.flyway.enabled dang false
=> Nghia la schema phai ton tai san trong DB. Khi demo/thuyet trinh can noi ro: moi truong nay duoc van hanh theo huong "schema da co truoc".

## 3.3 Spring Security + JWT
Ly thuyet:
- Authentication: xac thuc danh tinh
- Authorization: cap quyen thao tac theo role
- JWT gom claims nhu email, role, exp

Trong du an:
- JwtFilter doc Authorization Bearer token
- SecurityConfig khai bao endpoint public/protected va role
- @PreAuthorize o cac endpoint nhay cam

Kien thuc phai noi duoc khi thuyet trinh:
1. Vi sao dung stateless session
2. Vi sao token can co expiry
3. Vi sao can tach 401 (chua dang nhap) va 403 (khong du quyen)

## 3.4 React + Router + Axios
Ly thuyet:
- SPA (Single Page Application): dieu huong tren client
- Interceptor: xu ly token va loi chung mot cho
- Lazy loading route: giam bundle init

Trong du an:
- api.js tu dong gan token vao header
- Khi 401 thi clear token va chuyen trang login
- Route /admin va /staff duoc guard boi RequireBackoffice/RequireAdmin

---

## 4. Luong van hanh chinh cua he thong
## 4.1 Luong mua hang
1. User dang nhap, token luu localStorage
2. Them san pham vao gio
3. Checkout
4. Backend validate ton kho, tong tien, voucher
5. Tao order + order detail + payment record
6. Cap nhat ton kho
7. Co the kich hoat refresh recommendation

File de doc:
- backend/src/main/java/com/example/order/service/OrderServiceImpl.java
- frontend/src/app/providers/AppContext.jsx

## 4.2 Luong backoffice
- Staff: quan ly product/category/order/promotion
- Admin: them quyen user governance, analytics, recommendation governance

File de doc:
- backend/src/main/java/com/example/admin/controller/AdminGovernanceController.java
- frontend/src/routers/PrivateRoutes.jsx

---

## 5. FP-Growth: phan trong tam de thuyet trinh
## 5.1 FP-Growth la gi?
FP-Growth (Frequent Pattern Growth) la thuat toan tim tap muc xuat hien thuong xuyen trong giao dich.

Muc tieu trong e-commerce:
- Tim cap san pham thuong mua cung nhau
- Tao rule goi y: "Neu mua A thi de mua kem B"

So sanh nhanh:
- Apriori: sinh nhieu candidate, ton chi phi cao
- FP-Growth: nen du lieu thanh cau truc FP-tree de giam candidate generation

Trong code hien tai, implementation dang theo huong pair-count tren transaction (thuc dung), khong dung day du cau truc FP-tree co dien. Ban nen noi trung thuc khi thuyet trinh: "He thong ap dung y tuong frequent pattern mining theo phong cach FP-Growth practical".

## 5.2 Dau vao recommendation trong du an
Service chinh:
- backend/src/main/java/com/example/recommendation/service/EnhancedRecommendationService.java

Nguon du lieu:
1. ORDER source:
   - Lay tu TransactionRepository.findAllTransactions()
   - Chi dung order status da xac nhan/thanh cong: PAID, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, COMPLETED
2. BEHAVIOR source:
   - Lay tu ProductView 30 ngay gan nhat
   - Gom cap san pham hay duoc cung user xem

## 5.3 Cong thuc can hieu de trinh bay
Cho 2 san pham A, B:

- Support(A,B): so giao dich chua dong thoi A va B
- Support(A): so giao dich chua A
- Confidence(A -> B):

$$
Confidence(A -> B) = \frac{Support(A,B)}{Support(A)}
$$

Trong code:
- confidence duoc tinh tu pairOccurrences / baseCount
- rule duoc luu vao bang product_recommendation

Lift hien tai dang dat mac dinh 1.0 (chua tinh lift thuc te):
- Day la diem ban co the de xuat cai tien khi bao ve

## 5.4 Quy trinh mining trong EnhancedRecommendationService
1. Xoa recommendation cu (deleteAllInBatch)
2. Mine ORDER:
   - Group order -> set product
   - Dem productCount va pairCount
   - Loc theo minSupport
   - Sinh 2 chieu A->B va B->A
   - Loc tiep theo minConfidence
3. Mine BEHAVIOR:
   - Lay ProductView 30 ngay, co paging de tranh qua tai RAM
   - Dem cap co-view theo user
   - Loc theo minCoViews
   - Tinh confidence tu pair/baseCount
4. Save ket qua

## 5.5 Tuy chinh tham so FP-Growth (rat quan trong de noi)
Tham so cau hinh:
- app.recommendation.min-support
- app.recommendation.min-confidence
- app.recommendation.min-co-views

Ho tro override runtime qua API admin:
- POST /admin/recommendation/retrain
- POST /admin/recommendations/run

Query params:
- min_support
- min_confidence
- min_co_views

Y nghia tuning:
1. Tang min_support => rule it hon, chac hon
2. Giam min_support => rule nhieu hon, de nhiu
3. Tang min_confidence => uu tien lien ket manh
4. min_co_views cao => behavior rules chat hon

## 5.6 Cach giai thich recommendation "lai" (hybrid)
He thong khong chi dung order-based.
No ket hop:
- Rule ORDER (trong so 0.7)
- Rule BEHAVIOR (trong so 0.3)
- Neu thieu ket qua thi fallback them trending

Do do, recommendation vua dua vao mua hang, vua dua vao hanh vi xem.

## 5.7 Han che hien tai (ban nen chu dong noi)
1. Chua tinh lift thuc te (dang 1.0)
2. Rule duoc xoa va build lai moi lan mining
3. Chua co A/B testing recommendation
4. Chua co feedback loop danh gia CTR/CVR recommendation

Neu ban noi duoc han che + huong cai tien, diem bao ve thuong rat tot.

---

## 6. Cac file can luu y dac biet (uu tien doc)
## 6.1 Backend core
1. backend/src/main/resources/application.properties
2. backend/src/main/java/com/example/config/SecurityConfig.java
3. backend/src/main/java/com/example/security/JwtFilter.java
4. backend/src/main/java/com/example/order/service/OrderServiceImpl.java
5. backend/src/main/java/com/example/product/service/ProductServiceImpl.java
6. backend/src/main/java/com/example/admin/controller/AdminGovernanceController.java

## 6.2 Recommendation core
1. backend/src/main/java/com/example/recommendation/service/EnhancedRecommendationService.java
2. backend/src/main/java/com/example/recommendation/repository/TransactionRepository.java
3. backend/src/main/java/com/example/recommendation/repository/ProductRecommendationRepository.java
4. backend/src/main/java/com/example/recommendation/entity/ProductRecommendation.java
5. backend/src/main/java/com/example/recommendation/controller/AdminRecommendationController.java
6. backend/src/main/java/com/example/recommendation/controller/PersonalRecommendationController.java
7. backend/src/main/java/com/example/recommendation/controller/PublicRecommendationController.java

## 6.3 Frontend core
1. frontend/src/api/api.js
2. frontend/src/routers/index.jsx
3. frontend/src/routers/PrivateRoutes.jsx
4. frontend/src/app/providers/AppContext.jsx
5. frontend/src/App.jsx

---

## 7. Noi ve tinh toan doanh thu (de tranh bi hoi bat ngo)
Trong admin governance, analytics revenue dang tong hop theo Payment statuses hop le (SUCCESS/PAID/COMPLETED), khong lay truc tiep tu orders.

Y nghia:
- So sat nghiep vu thanh toan hon
- Tranh tinh nham order chua thanh toan

File:
- backend/src/main/java/com/example/admin/controller/AdminGovernanceController.java

---

## 8. Luu y ve du lieu san pham va cleanup
He thong co endpoint cleanup unsold products:
- POST /admin/products/cleanup-unsold
- Co che do preview (execute=false) va execute (true)

Muc dich:
- Don kho du lieu recommendation
- Loai san pham khong ban / khong hinh de giam nhiu

File:
- backend/src/main/java/com/example/product/service/ProductCleanupService.java

---

## 9. Khung thuyet trinh goi y (10-15 phut)
## Phan A (2 phut): Big picture
- Bai toan
- Kien truc frontend/backend

## Phan B (4 phut): Luong nghiep vu
- Login/JWT
- Cart -> Checkout -> Order
- Admin governance

## Phan C (5 phut): FP-Growth + Recommendation
- Ly thuyet support/confidence
- Cach implementation hien tai
- Demo tuning min_support/min_confidence/min_co_views
- Han che va huong nang cap

## Phan D (2-3 phut): Ket luan
- Gia tri he thong
- Ke hoach phat trien tiep

---

## 10. Q&A mau de luyen
1. Tai sao dung JWT thay vi session?
2. Vi sao recommendation can ket hop ORDER va BEHAVIOR?
3. min_support/min_confidence anh huong sao den chat luong goi y?
4. Tai sao doanh thu admin lay tu payment thay vi order?
5. Tai sao can cleanup san pham khong ban khi train recommendation?
6. Neu data volume tang manh thi service mining se scale ra sao?

---

## 11. Checklist truoc khi len thuyet trinh
1. Chay lai demo local (frontend + backend)
2. Dam bao co du lieu recommendation trong product_recommendation
3. Test endpoint retrain voi tham so custom
4. Chuan bi 1-2 case minh hoa recommendation truoc/sau tuning
5. Chuan bi slide "han che va huong nang cap" (rat de ghi diem)

---

## 12. Script ngan (ban co the doc nhu thuoc)
"Toytoishop la he thong e-commerce gom frontend React va backend Spring Boot. Bao mat dua tren JWT va role-based authorization. Luong nghiep vu chinh la cart-checkout-order, trong do backend kiem tra ton kho, tong tien, voucher va thanh toan. Diem ky thuat noi bat la recommendation engine theo huong frequent pattern mining, ket hop du lieu mua hang va hanh vi xem de tao goi y ca nhan hoa. He thong cho phep admin retrain voi tham so min_support, min_confidence, min_co_views de tuning chat luong rule. Day la nen tang de toi uu conversion va trai nghiem nguoi dung." 

---

Neu ban muon, buoc tiep theo toi co the tao them 1 file:
- docs/SLIDE_SCRIPT_12_SLIDES.md
trong do moi slide co "Noi gi trong 30-60 giay" de ban tap noi nhu thi van dap.

---

## 13. Giai thich code theo tung lop (de ban doc ma khong bi ngop)
Muc tieu phan nay: nhin 1 file la biet no thuoc lop nao, trach nhiem gi, va doc theo thu tu nao.

## 13.1 Controller layer (lop giao tiep HTTP)
Vai tro:
- Nhan request
- Validate input co ban
- Goi service
- Tra response theo ApiResponse

Vi du trong du an:
1. AuthController
   - Dang ky, dang nhap, refresh token
   - Tra token cho frontend
2. OrderController
   - Nhan request checkout/quan ly don
3. AdminGovernanceController
   - User governance, analytics, recommendation retrain, cleanup unsold products

Ban can luu y:
- Controller KHONG nen chua business logic dai
- Neu thay logic dai trong controller, do la diem co the refactor

## 13.2 Service layer (trai tim nghiep vu)
Vai tro:
- Chua business rules
- Dieu phoi nhieu repository
- Dam bao transaction

Vi du quan trong:
1. OrderServiceImpl
   - Validate ownership, stock, total amount
   - Tao order, order detail, payment
   - Cap nhat ton kho
2. ProductServiceImpl
   - CRUD san pham + variant + gia + anh
   - Kiem tra rang buoc "da ban roi thi khong cho xoa"
3. EnhancedRecommendationService
   - Mining ORDER + BEHAVIOR
   - Luu rule recommendation

Ban can luu y:
- Doc service theo pattern "input -> validate -> process -> persist -> output"
- Tim cac throw BusinessException de hieu tat ca nghiep vu bi chan

## 13.3 Repository layer (truy van du lieu)
Vai tro:
- Truy van CSDL
- Tranh viet SQL o controller/service neu khong can

Vi du:
1. TransactionRepository
   - Lay order transactions phuc vu recommendation
2. ProductRecommendationRepository
   - Query rules theo product/source/confidence
3. OrderItemRepository
   - Kiem tra san pham da tung ban chua

Ban can luu y:
- Query nao filter theo status thanh cong la query quan trong nghiep vu
- Query native dung cho endpoint can performance/tinh nang dac thu

## 13.4 Security flow (luong bao mat)
Thu tu xay ra:
1. Request vao SecurityFilterChain
2. JwtFilter doc Authorization header
3. Validate token, extract email + role
4. Set Authentication vao SecurityContext
5. Den endpoint co @PreAuthorize va check role

Diem can nho:
- 401: chua login/token loi
- 403: da login nhung khong du quyen

## 13.5 Frontend flow (React)
Thu tu xay ra:
1. main.jsx khoi tao app + provider
2. RouterProvider load route tree
3. api.js interceptor gan token
4. Component goi API va render state

Vi du gio hang:
- AppContext co optimistic update: cap nhat UI truoc, neu API fail thi rollback
- Day la diem de ban noi ve UX va tinh nhat quan du lieu

---

## 14. Thu vien va cong nghe da su dung (kem ly thuyet ngan gon)
Phan nay la "cheat sheet" de tra loi nhanh khi bi hoi "tai sao em dung thu vien nay?"

## 14.1 Backend dependencies (pom.xml)
1. spring-boot-starter-web
   - Ly do: xay REST API nhanh, ho tro MVC, validation, json
2. spring-boot-starter-data-jpa
   - Ly do: ORM qua Hibernate, repository pattern
3. spring-boot-starter-security
   - Ly do: authentication/authorization theo chuan Spring
4. spring-boot-starter-validation
   - Ly do: validate request DTO bang annotation
5. postgresql
   - Ly do: CSDL quan he on dinh, hop giao dich e-commerce
6. jjwt-api + jjwt-impl + jjwt-jackson
   - Ly do: tao/verify JWT
7. bucket4j-core
   - Ly do: rate limiting tranh spam API
8. spring-dotenv
   - Ly do: nap bien moi truong khi dev local
9. flyway-core (dang co dependency, hien tai disabled trong config)
   - Ly do ly thuyet: quan ly migration schema theo version
10. lombok
   - Ly do: giam boilerplate getter/setter/constructor/builder

## 14.2 Frontend dependencies (package.json)
1. react + react-dom
   - Ly do: xay UI component-based
2. vite
   - Ly do: dev server nhanh, build toi uu
3. axios
   - Ly do: HTTP client co interceptor
4. react-router-dom
   - Ly do: client-side routing + route guards
5. @tanstack/react-query
   - Ly do: quan ly server state, caching, refetch logic
6. zustand
   - Ly do: state management gon nhe cho store theo module
7. tailwindcss + postcss + autoprefixer
   - Ly do: utility-first CSS, build CSS nhanh
8. framer-motion
   - Ly do: animation cho UX
9. recharts
   - Ly do: ve chart cho dashboard/analytics
10. socket.io-client
    - Ly do: san sang cho realtime event
11. dompurify
    - Ly do: sanitize HTML tranh XSS khi render noi dung dong

## 14.3 Cong nghe loi va ly thuyet nen ban nen thuoc
1. RESTful API
   - Resource-based endpoint, dung dung HTTP method
2. Stateless auth voi JWT
   - Server khong giu session state theo user
3. RBAC (Role Based Access Control)
   - Cap quyen theo vai tro
4. Transaction ACID
   - Nhat quan du lieu trong checkout/payment
5. Frequent pattern mining
   - Co so ly thuyet cho recommendation

---

## 15. Cach tra loi nhanh neu bi hoi "code nay chay ra sao?"
Ban co the tra loi theo khung 5 buoc:
1. Endpoint nao nhan request?
2. Service nao xu ly nghiep vu?
3. Repository nao truy van gi?
4. Co transaction/security check nao?
5. Response tra ve frontend dang gi?

Vi du checkout:
1. OrderController nhan /orders/checkout
2. OrderServiceImpl validate stock + total + voucher
3. save Order, save OrderItem, save Payment
4. cap nhat ton kho trong transaction
5. tra OrderResponse

Neu ban noi duoc dung 5 buoc nay, nguoi nghe se thay ban hieu code that.
