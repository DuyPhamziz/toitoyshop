-- Ensure promotion columns exist for public voucher endpoints.
-- Safe for legacy databases missing voucher/public fields.

ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS code VARCHAR(50),
    ADD COLUMN IF NOT EXISTS type VARCHAR(30) NOT NULL DEFAULT 'PERCENT',
    ADD COLUMN IF NOT EXISTS max_usage INTEGER,
    ADD COLUMN IF NOT EXISTS current_usage INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS min_order_amount DECIMAL(15,2),
    ADD COLUMN IF NOT EXISTS max_discount_amount DECIMAL(15,2),
    ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_promotion_code_upper
    ON promotion (UPPER(code));
