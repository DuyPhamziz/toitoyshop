ALTER TABLE IF EXISTS product
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE IF EXISTS product_variant
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE IF EXISTS inventory
    ADD COLUMN IF NOT EXISTS reserved_quantity INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE inventory
SET reserved_quantity = COALESCE(reserved_quantity, 0),
    updated_at = COALESCE(updated_at, NOW());

ALTER TABLE IF EXISTS orders
    ADD COLUMN IF NOT EXISTS shipping_address TEXT,
    ADD COLUMN IF NOT EXISTS shipping_phone VARCHAR(32),
    ADD COLUMN IF NOT EXISTS note TEXT,
    ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

UPDATE orders
SET shipping_fee = COALESCE(shipping_fee, 0),
    updated_at = COALESCE(updated_at, order_date, NOW());

ALTER TABLE IF EXISTS image_product
    ADD COLUMN IF NOT EXISTS variant_id UUID;

UPDATE image_product ip
SET variant_id = src.variant_id
FROM (
        SELECT
                ip2.image_product_id,
                (
                        SELECT pv.variant_id
                        FROM product_variant pv
                        WHERE pv.product_id = ip2.product_id
                            AND pv.deleted_at IS NULL
                        ORDER BY pv.variant_id
                        LIMIT 1
                ) AS variant_id
        FROM image_product ip2
        WHERE ip2.variant_id IS NULL
) src
WHERE ip.image_product_id = src.image_product_id
    AND src.variant_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_inventory_variant_id ON inventory (variant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_variant_available ON inventory (variant_id, quantity, reserved_quantity);
CREATE INDEX IF NOT EXISTS idx_product_sellable ON product (is_active, deleted_at);
CREATE INDEX IF NOT EXISTS idx_product_variant_sellable ON product_variant (product_id, is_active, deleted_at);
CREATE INDEX IF NOT EXISTS idx_image_product_variant_id ON image_product (variant_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_status_date ON orders (user_id, status, order_date DESC);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_image_product_variant'
    ) THEN
        ALTER TABLE image_product
            ADD CONSTRAINT fk_image_product_variant
            FOREIGN KEY (variant_id) REFERENCES product_variant(variant_id);
    END IF;
END $$;