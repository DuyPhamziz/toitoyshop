-- V26__add_promotion_planned_reopen_at.sql
-- Thêm cột planned_reopen_at để staff có thể cho khách biết khi nào km sẽ mở lại

ALTER TABLE promotion
ADD COLUMN IF NOT EXISTS planned_reopen_at TIMESTAMP NULL;

COMMENT ON COLUMN promotion.planned_reopen_at IS 'Dự kiến mở lại khuyến mãi. Hiển thị cho khách khi khuyến mãi hết hạn hoặc bị tắt.';
