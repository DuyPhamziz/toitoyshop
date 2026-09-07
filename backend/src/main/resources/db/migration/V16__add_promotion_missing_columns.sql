-- V16: Thêm tất cả các cột còn thiếu bảng promotion
-- Giải pháp triệt để thay vì dùng @Transient
-- Chạy thủ công qua psql hoặc enable flyway tạm thời

-- 1. Cột code (mã khuyến mãi, duy nhất)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS code VARCHAR(50) UNIQUE;

-- 2. Cột type (loại khuyến mãi)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS type VARCHAR(30) NOT NULL DEFAULT 'PERCENT';

-- 3. Cột max_usage (số lượt sử dụng tối đa)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS max_usage INTEGER;

-- 4. Cột current_usage (số lượt đã sử dụng)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS current_usage INTEGER NOT NULL DEFAULT 0;

-- 5. Cột min_order_amount (đơn hàng tối thiểu)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS min_order_amount DECIMAL(15,2);

-- 6. Cột max_discount_amount (số tiền giảm tối đa)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS max_discount_amount DECIMAL(15,2);

-- 7. Cột is_public (hiển thị trang khuyến mãi công khai)
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE;
