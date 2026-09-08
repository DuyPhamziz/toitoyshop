-- V8: Add shipping fields to orders table
-- Required for checkout flow

DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'orders') THEN
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT;
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_phone VARCHAR(20);
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_name VARCHAR(100);

        -- Index for faster order lookups by user
        IF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_name = 'orders'
              AND column_name = 'created_at'
        ) THEN
            CREATE INDEX IF NOT EXISTS idx_orders_user_id_created_at ON orders(user_id, created_at DESC);
        ELSE
            CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
        END IF;
    END IF;
END $$;
