-- V6: Align database schema with dn.md design
-- All changes are additive, renamed, or dropped columns/constraints.
-- Safe: uses IF EXISTS / IF NOT EXISTS guards throughout.

-- ============================================================
-- 1. orders: remove shipping_address, shipping_phone, updated_at
-- ============================================================
ALTER TABLE orders
    DROP COLUMN IF EXISTS shipping_address,
    DROP COLUMN IF EXISTS shipping_phone,
    DROP COLUMN IF EXISTS updated_at;

-- ============================================================
-- 2. product: remove updated_at
-- ============================================================
ALTER TABLE product
    DROP COLUMN IF EXISTS updated_at;

-- ============================================================
-- 3. product_variant: remove name, stock_quantity, is_default, updated_at
-- ============================================================
ALTER TABLE product_variant
    DROP COLUMN IF EXISTS name,
    DROP COLUMN IF EXISTS stock_quantity,
    DROP COLUMN IF EXISTS is_default,
    DROP COLUMN IF EXISTS updated_at;

-- ============================================================
-- 4. category: remove image_url, display_order, updated_at
-- ============================================================
ALTER TABLE category
    DROP COLUMN IF EXISTS image_url,
    DROP COLUMN IF EXISTS display_order,
    DROP COLUMN IF EXISTS updated_at;

-- Rename date → created_at if date column exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'price' AND column_name = 'date'
    ) THEN
        ALTER TABLE price RENAME COLUMN date TO created_at;
    END IF;
END $$;

ALTER TABLE price
    ADD COLUMN IF NOT EXISTS sale_price   NUMERIC(12, 2),
    ADD COLUMN IF NOT EXISTS variant_id   UUID;

-- Backfill variant_id from previous product_id relationship before dropping it.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'price' AND column_name = 'product_id'
    ) THEN
        UPDATE price pr
        SET variant_id = src.variant_id
        FROM (
            SELECT
                pr2.price_id,
                (
                    SELECT pv.variant_id
                    FROM product_variant pv
                    WHERE pv.product_id = pr2.product_id
                      AND pv.deleted_at IS NULL
                    ORDER BY pv.created_at NULLS LAST, pv.variant_id
                    LIMIT 1
                ) AS variant_id
            FROM price pr2
            WHERE pr2.variant_id IS NULL
        ) src
        WHERE pr.price_id = src.price_id
          AND src.variant_id IS NOT NULL;
    END IF;
END $$;

-- Backfill sale_price from variant when possible.
UPDATE price pr
SET sale_price = COALESCE(pr.sale_price, pv.sale_price, pv.price, pr.import_price)
FROM product_variant pv
WHERE pr.variant_id = pv.variant_id
  AND pr.sale_price IS NULL;

UPDATE price
SET sale_price = COALESCE(sale_price, import_price)
WHERE sale_price IS NULL;

-- Backfill created_at where null
UPDATE price SET created_at = NOW() WHERE created_at IS NULL;

DO $$
DECLARE
    r RECORD;
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'price' AND column_name = 'product_id'
    ) THEN
        FOR r IN
            SELECT conname
            FROM pg_constraint
            WHERE conrelid = 'price'::regclass
              AND contype = 'f'
              AND conkey @> ARRAY[(
                    SELECT attnum
                    FROM pg_attribute
                    WHERE attrelid = 'price'::regclass
                      AND attname = 'product_id'
                )]
        LOOP
            EXECUTE 'ALTER TABLE price DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
        END LOOP;

        ALTER TABLE price DROP COLUMN IF EXISTS product_id;
    END IF;
END $$;

ALTER TABLE price
    DROP COLUMN IF EXISTS profit_price,
    DROP COLUMN IF EXISTS deduct;

-- Add FK for variant_id (nullable, so existing rows with NULL are fine)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_price_variant'
    ) THEN
        ALTER TABLE price
            ADD CONSTRAINT fk_price_variant
            FOREIGN KEY (variant_id) REFERENCES product_variant(variant_id);
    END IF;
END $$;

ALTER TABLE image_product
    ADD COLUMN IF NOT EXISTS is_main     BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS created_at  TIMESTAMPTZ DEFAULT NOW();

UPDATE image_product
SET created_at = NOW()
WHERE created_at IS NULL;

DO $$
DECLARE
    r RECORD;
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'image_product' AND column_name = 'product_id'
    ) THEN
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
                    ORDER BY pv.created_at NULLS LAST, pv.variant_id
                    LIMIT 1
                ) AS variant_id
            FROM image_product ip2
            WHERE ip2.variant_id IS NULL
        ) src
        WHERE ip.image_product_id = src.image_product_id
          AND src.variant_id IS NOT NULL;

        ALTER TABLE image_product ALTER COLUMN product_id DROP NOT NULL;

        FOR r IN
            SELECT conname
            FROM pg_constraint
            WHERE conrelid = 'image_product'::regclass
              AND contype = 'f'
              AND conkey @> ARRAY[(
                    SELECT attnum
                    FROM pg_attribute
                    WHERE attrelid = 'image_product'::regclass
                      AND attname = 'product_id'
                )]
        LOOP
            EXECUTE 'ALTER TABLE image_product DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
        END LOOP;

        ALTER TABLE image_product DROP COLUMN IF EXISTS product_id;
    END IF;
END $$;

-- ============================================================
-- 7. warehouse: add location and created_at
-- ============================================================
ALTER TABLE warehouse
    ADD COLUMN IF NOT EXISTS location   TEXT,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ============================================================
-- 8. receipt: rename date → receipt_date, add note
-- ============================================================
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'receipt' AND column_name = 'date'
    ) THEN
        ALTER TABLE receipt RENAME COLUMN date TO receipt_date;
    END IF;
END $$;

ALTER TABLE receipt
    ADD COLUMN IF NOT EXISTS note TEXT;

-- ============================================================
-- 9. supplier: add email and created_at
-- ============================================================
ALTER TABLE supplier
    ADD COLUMN IF NOT EXISTS email      VARCHAR(100),
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ============================================================
-- 10. users: add is_active + created_at; migrate and drop status
-- ============================================================
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS is_active  BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Migrate status → is_active
UPDATE users
SET is_active = CASE
    WHEN status IS NULL OR lower(status) IN ('active', 'enabled') THEN TRUE
    ELSE FALSE
END
WHERE status IS NOT NULL;

ALTER TABLE users
    DROP COLUMN IF EXISTS status;

-- ============================================================
-- 11. roles: rename r_id → role_id, r_name → role_name, r_note → role_note; add created_at
-- ============================================================
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'roles' AND column_name = 'r_id'
    ) THEN
        ALTER TABLE roles RENAME COLUMN r_id TO role_id;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'roles' AND column_name = 'r_name'
    ) THEN
        ALTER TABLE roles RENAME COLUMN r_name TO role_name;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'roles' AND column_name = 'r_note'
    ) THEN
        ALTER TABLE roles RENAME COLUMN r_note TO role_note;
    END IF;
END $$;

ALTER TABLE roles
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ============================================================
-- 12. address: add created_at
-- ============================================================
ALTER TABLE address
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ============================================================
-- 13. cart: drop status, add created_at
-- ============================================================
ALTER TABLE cart
    DROP COLUMN IF EXISTS status;

ALTER TABLE cart
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ============================================================
-- 14. in_the_cart: drop price, add added_at
-- ============================================================
ALTER TABLE in_the_cart
    DROP COLUMN IF EXISTS price;

ALTER TABLE in_the_cart
    ADD COLUMN IF NOT EXISTS added_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ============================================================
-- 15. comment: rename create_date → created_at
-- ============================================================
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'comment' AND column_name = 'create_date'
    ) THEN
        ALTER TABLE comment RENAME COLUMN create_date TO created_at;
    END IF;
END $$;

-- ============================================================
-- 16. likes: add created_at
-- ============================================================
ALTER TABLE likes
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ============================================================
-- 18. payment_method: add description
-- ============================================================
ALTER TABLE payment_method
    ADD COLUMN IF NOT EXISTS description TEXT;

-- ============================================================
-- 19. promotion: add is_active
-- ============================================================
ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
