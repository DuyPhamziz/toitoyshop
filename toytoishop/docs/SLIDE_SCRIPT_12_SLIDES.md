# Slide Script 12 Slides - Toytoishop

Tai lieu nay la kich ban noi de ban tap thuyet trinh trong 10-15 phut.
Moi slide co:
- Muc tieu
- Noi gi trong 30-60 giay
- Cau noi chuyen slide tiep theo

---

## Slide 1 - Mo dau du an
### Muc tieu
Gioi thieu du an trong 1 cau ro rang.

### Script goi y (30-40s)
"Xin chao thay/co va cac ban, hom nay em trinh bay du an Toytoishop. Day la he thong thuong mai dien tu cho do choi mo hinh, gom frontend React va backend Spring Boot. Du an tap trung vao 3 nhom gia tri: ban hang online, quan tri van hanh backoffice, va goi y san pham thong minh bang recommendation."

### Chuyen slide
"Dau tien, em se noi nhanh bai toan va muc tieu nghiep vu cua he thong."

---

## Slide 2 - Bai toan va muc tieu nghiep vu
### Muc tieu
Cho thay ly do du an duoc xay dung.

### Script goi y (40-50s)
"Bai toan dat ra la xay dung mot he thong co the phuc vu dong thoi khach hang va nhan su noi bo. Khach hang can xem san pham, them gio hang, checkout va theo doi don. Staff va admin can quan ly danh muc, san pham, don hang, khuyen mai va bao cao. Ngoai ra, de tang ti le chuyen doi, he thong co module recommendation dua tren lich su mua va hanh vi xem."

### Chuyen slide
"De giai bai toan do, du an duoc chia thanh kien truc frontend-backend nhu sau."

---

## Slide 3 - Kien truc tong the
### Muc tieu
Mo ta tong quan he thong ky thuat.

### Script goi y (45-60s)
"He thong gom 2 lop chinh. Lop frontend su dung React va Vite, chiu trach nhiem giao dien, route va goi API. Lop backend su dung Spring Boot, chia thanh controller, service, repository de xu ly nghiep vu va thao tac du lieu. CSDL la PostgreSQL. Toan bo API backend dat duoi context path /api. Kieu kien truc nay giup tach biet ro trach nhiem va de mo rong ve sau."

### Chuyen slide
"Tiep theo em di sau hon vao stack cong nghe va tai sao chon nhung cong nghe nay."

---

## Slide 4 - Cong nghe su dung va ly do
### Muc tieu
Giai thich lua chon cong nghe theo bai toan.

### Script goi y (50-60s)
"Backend dung Java 17 va Spring Boot vi he sinh thai on dinh, manh ve security va transaction. Truy van su dung Spring Data JPA de tang toc do phat trien. Bao mat su dung Spring Security ket hop JWT de ho tro stateless authentication. Frontend dung React de xay SPA, axios de goi API, react-router-dom de dieu huong, va state duoc quan ly theo context/store. Tong the stack nay can bang giua toc do phat trien, tinh on dinh va kha nang mo rong."

### Chuyen slide
"Sau day la luong nghiep vu chinh tu goc nhin nguoi dung."

---

## Slide 5 - Luong nghiep vu khach hang
### Muc tieu
Cho thay user journey ro rang.

### Script goi y (50-60s)
"Luong khach hang gom cac buoc: dang nhap, xem san pham, them vao gio, ap voucher, checkout, va theo doi don hang. O backend, OrderService se kiem tra ton kho, tinh tong tien, validate voucher, tao order va chi tiet don, sau do cap nhat ton kho. Neu thanh toan online, he thong luu payment record va theo doi trang thai. Luong nay duoc bao boi transaction de tranh du lieu lech khi co loi."

### Chuyen slide
"Sau luong khach hang, em trinh bay nhanh luong backoffice cho staff va admin."

---

## Slide 6 - Luong backoffice va RBAC
### Muc tieu
Lam ro phan quyen va kha nang quan tri.

### Script goi y (45-60s)
"He thong phan quyen theo role: CUSTOMER, STAFF, ADMIN. Staff co the quan ly san pham, don hang, kho, khuyen mai. Admin co them quyen quan tri nguoi dung, analytics doanh thu va recommendation governance. SecurityConfig quy dinh endpoint nao public, endpoint nao can role cu the. Ngoai ra, he thong tach ro 401 va 403 de xu ly bao mat va UX ro rang hon."

### Chuyen slide
"Phan tiep theo la diem nhan ky thuat cua du an: thuat toan recommendation theo huong FP-Growth."

---

## Slide 7 - FP-Growth: Ly thuyet can ban
### Muc tieu
Dat nen ly thuyet truoc khi vao code.

### Script goi y (50-60s)
"FP-Growth la nhom thuat toan frequent pattern mining, dung de tim nhung cap san pham xuat hien thuong xuyen trong giao dich. Tu do sinh ra association rule nhu A dan den B. Hai chi so quan trong la support va confidence. Trong du an, confidence duoc tinh bang tan suat cap A-B chia cho tan suat A. Muc tieu nghiep vu la tao goi y frequently bought together cho trang chi tiet va trang ca nhan hoa."

### Chuyen slide
"Bay gio em se noi cach module nay duoc implement thuc te trong code."

---

## Slide 8 - FP-Growth: Cach implement trong du an
### Muc tieu
Noi duoc implementation dang chay hien tai.

### Script goi y (55-60s)
"Service trung tam la EnhancedRecommendationService. Moi lan mining, he thong xoa rule cu roi sinh rule moi de tranh stale data. Nguon ORDER lay tu cac don co trang thai thanh cong nhu PAID, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, COMPLETED. Nguon BEHAVIOR lay tu product view 30 ngay gan nhat. Ket qua duoc luu vao bang product_recommendation voi source ORDER hoac BEHAVIOR. He thong su dung cach tinh practical dua tren pair counting, phu hop voi data hien tai de trien khai nhanh va on dinh."

### Chuyen slide
"Diem quan trong tiep theo la kha nang tuning tham so recommendation trong luc van hanh."

---

## Slide 9 - FP-Growth: Tuning va custom tham so
### Muc tieu
Cho thay ban nam duoc cach dieu chinh chat luong rule.

### Script goi y (50-60s)
"Du an ho tro custom tham so qua config va qua API admin. Ba tham so chinh la min_support, min_confidence, va min_co_views. min_support cao thi rule it nhung chac hon. min_confidence cao thi chi giu rule co xac suat manh. min_co_views dieu chinh do chat cua behavior rule. Admin co the retrain bang endpoint /admin/recommendation/retrain hoac /admin/recommendations/run kem query params de tuning theo tung giai doan du lieu."

### Chuyen slide
"Ben canh diem manh, em cung neu ro han che hien tai va huong nang cap."

---

## Slide 10 - Han che va huong nang cap
### Muc tieu
The hien tu duy ky thuat va cai tien.

### Script goi y (50-60s)
"Mot so han che hien tai: lift dang mac dinh 1.0, chua tinh day du theo xac suat nen. Mining dang theo batch xoa va tao lai toan bo rule. Chua co A/B testing de do hieu qua recommendation theo nhom nguoi dung. Huong nang cap la bo sung tinh lift that, chuyen sang incremental update, them dashboard theo doi CTR/CVR recommendation, va xay pipeline danh gia chat luong rule theo thoi gian."

### Chuyen slide
"Sau day em tong hop cac file code can doc ky nhat neu muon hieu sau du an."

---

## Slide 11 - Danh sach file can doc ky
### Muc tieu
Chi ro file then chot de hoi dap.

### Script goi y (45-55s)
"Neu can hieu nhanh va sau, em uu tien cac file: SecurityConfig va JwtFilter de nam bao mat, OrderServiceImpl de nam nghiep vu checkout, AdminGovernanceController de nam phan quan tri va analytics, va EnhancedRecommendationService de nam module FP-Growth. Ben frontend, can doc api.js de hieu interceptor token, routers de hieu route guard, va AppContext/store de hieu data flow gio hang va user session."

### Chuyen slide
"Cuoi cung la ket luan va gia tri ma du an mang lai."

---

## Slide 12 - Ket luan
### Muc tieu
Chot van de, gia tri, va huong phat trien.

### Script goi y (40-50s)
"Tom lai, Toytoishop la he thong e-commerce fullstack co phan quyen ro rang, luong dat hang on dinh, va recommendation co kha nang tuy chinh. Gia tri chinh la vua giai quyet van hanh ban hang, vua dat nen de toi uu trai nghiem mua sam bang goi y san pham. Huong tiep theo la nang cap recommendation theo huong data-driven va do luong hieu qua bang cac chi so kinh doanh. Em xin cam on thay/co va cac ban."

---

# Phan luyen noi nhanh (bonus)
Neu ban bi run, hay hoc thuoc 4 cau khung nay:
1. "Bai toan cua em la..."
2. "Kien truc em chon la... vi..."
3. "Diem ky thuat noi bat la FP-Growth, no hoat dong nhu sau..."
4. "Han che hien tai va huong nang cap cua em la..."

Chi can noi ro 4 cau nay + 2 vi du cu the, buoi thuyet trinh se rat chac.
