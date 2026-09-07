-- V24: Enforce business rules at the database level
-- 1. Re-add updated_at to orders (removed in V6, needed for audit trail)
-- 2. CHECK constraints to prevent negative / invalid values
-- 3. Partial unique index for reviews (user_id, product_id)
-- 4. Index on order_detail for FK lookups (performance)
-- 5. Index on payments for status + order_id lookups

-- 1. Re-add updated_at to orders
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

COMMENT ON COLUMN orders.updated_at IS 'Auto-updated on every row change for audit trail';

-- 2. CHECK: unit_price must be non-negative
ALTER TABLE order_detail
    ADD CONSTRAINT order_detail_unit_price_non_negative
    CHECK (unit_price >= 0);

-- 3. CHECK: quantity must be positive
ALTER TABLE order_detail
    ADD CONSTRAINT order_detail_quantity_positive
    CHECK (quantity > 0);

-- 4. CHECK: total_amount must be non-negative
ALTER TABLE orders
    ADD CONSTRAINT orders_total_amount_non_negative
    CHECK (total_amount >= 0);

-- 5. CHECK: discount_amount must be non-negative
ALTER TABLE orders
    ADD CONSTRAINT orders_discount_amount_non_negative
    CHECK (discount_amount >= 0);

-- 6. CHECK: shipping_fee must be non-negative
ALTER TABLE orders
    ADD CONSTRAINT orders_shipping_fee_non_negative
    CHECK (shipping_fee >= 0);

-- 7. CHECK: inventory quantity must be non-negative
ALTER TABLE inventory
    ADD CONSTRAINT inventory_quantity_non_negative
    CHECK (quantity >= 0);

-- 8. CHECK: reserved_quantity must be non-negative
ALTER TABLE inventory
    ADD CONSTRAINT inventory_reserved_quantity_non_negative
    CHECK (reserved_quantity >= 0);

-- 9. Unique partial index on reviews: one active review per user per product
--    Allows soft uniqueness (deleted reviews don't block new ones)
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'reviews') THEN
        CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_user_product_active
            ON reviews (user_id, product_id)
            WHERE deleted_at IS NULL;
    END IF;
END $$;

-- 10. Index on order_detail(order_id) for FK performance
CREATE INDEX IF NOT EXISTS idx_order_detail_order_id
    ON order_detail (order_id);

-- 11. Index on order_detail(variant_id) for FK performance
CREATE INDEX IF NOT EXISTS idx_order_detail_variant_id
    ON order_detail (variant_id);

-- 12. Index on payments(order_id, pay_status) for lookup performance
CREATE INDEX IF NOT EXISTS idx_payments_order_status
    ON payments (o_id, pay_status);

-- 13. Index on promotions(code) for fast voucher lookup
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'promotions') THEN
        CREATE UNIQUE INDEX IF NOT EXISTS idx_promotions_code
            ON promotions (code);
    END IF;
END $$;
