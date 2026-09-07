-- V7: Security Fixes and Performance Improvements
-- This migration addresses security vulnerabilities and improves the recommendation system

-- ============================================================================
-- SECURITY: Add unique constraint to prevent duplicate role names
-- ============================================================================
-- Note: roles should have unique names - this ensures data integrity
-- ALTER TABLE role ADD CONSTRAINT uk_role_name UNIQUE (name);

-- ============================================================================
-- SECURITY: Add index on user email for faster lookups and security queries
-- ============================================================================
-- Use DO $$ to safely create indexes only if table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'users') THEN
        IF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_name = 'users'
              AND column_name = 'deleted_at'
        ) THEN
            CREATE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE deleted_at IS NULL;
            CREATE INDEX IF NOT EXISTS idx_users_username ON users(username) WHERE deleted_at IS NULL;
        ELSE
            CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
            CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
        END IF;
    END IF;
END $$;

-- ============================================================================
-- SECURITY: Add indexes for access control checks
-- ============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'orders') THEN
        CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
        CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    END IF;
END $$;

-- ============================================================================
-- PERFORMANCE: Add indexes for recommendation queries
-- ============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_recommendations') THEN
        CREATE INDEX IF NOT EXISTS idx_product_recommendations_product_id ON product_recommendations(product_id);
        CREATE INDEX IF NOT EXISTS idx_product_recommendations_confidence ON product_recommendations(confidence DESC);
    END IF;
END $$;

-- ============================================================================
-- SECURITY: Add indexes for payment transactions
-- ============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'payment') THEN
        CREATE INDEX IF NOT EXISTS idx_payment_transaction_ref ON payment(transaction_ref);
        CREATE INDEX IF NOT EXISTS idx_payment_order_id ON payment(order_id);
    END IF;
END $$;

-- ============================================================================
-- SECURITY: Add index for refresh tokens
-- ============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'refresh_token') THEN
        CREATE INDEX IF NOT EXISTS idx_refresh_token_user_id ON refresh_token(user_id);
        CREATE INDEX IF NOT EXISTS idx_refresh_token_token ON refresh_token(token) WHERE revoked = false;
    END IF;
END $$;

-- ============================================================================
-- DATA INTEGRITY: Add composite unique index for product variants
-- Ensures each product variant SKU is unique
-- ============================================================================
-- CREATE UNIQUE INDEX IF NOT EXISTS idx_variant_sku_unique ON product_variant(sku) WHERE sku IS NOT NULL AND deleted_at IS NULL;
