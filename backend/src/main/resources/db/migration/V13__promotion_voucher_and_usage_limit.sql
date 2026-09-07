-- V13: Add voucher code, usage tracking, min order, and type to promotions
-- Required for the voucher/promo-code system with usage limits

ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS code VARCHAR(50) UNIQUE,
    ADD COLUMN IF NOT EXISTS type VARCHAR(30) NOT NULL DEFAULT 'PERCENT',
    ADD COLUMN IF NOT EXISTS max_usage INTEGER,
    ADD COLUMN IF NOT EXISTS current_usage INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS min_order_amount DECIMAL(15,2),
    ADD COLUMN IF NOT EXISTS max_discount_amount DECIMAL(15,2),
    ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE;
