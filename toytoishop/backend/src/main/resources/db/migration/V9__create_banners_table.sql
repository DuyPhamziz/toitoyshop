-- Migration for banners and product_view tables
-- V9__create_banners_and_product_view_tables.sql

-- Create product_view table for tracking user product views (recommendations)
-- Using DO $$ to safely check if table exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_view') THEN
        CREATE TABLE product_view (
            user_id UUID NOT NULL,
            product_id UUID NOT NULL,
            view_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
            PRIMARY KEY (user_id, product_id, view_time)
        );
    END IF;
END $$;

-- Create indexes for product_view
CREATE INDEX IF NOT EXISTS idx_product_view_user_product ON product_view(user_id, product_id);
CREATE INDEX IF NOT EXISTS idx_product_view_time ON product_view(view_time DESC);

-- Create banners table
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'banners') THEN
        CREATE TABLE banners (
            b_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            b_title VARCHAR(150),
            b_image_url TEXT NOT NULL,
            b_link_url TEXT,
            b_position VARCHAR(50),
            b_start_time TIMESTAMP WITH TIME ZONE,
            b_end_time TIMESTAMP WITH TIME ZONE,
            b_priority INTEGER DEFAULT 0,
            b_status VARCHAR(20) DEFAULT 'active',
            b_created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            b_created_by UUID
        );
    END IF;
END $$;

-- Insert sample active banners only if table is empty
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'banners') THEN
        IF NOT EXISTS (SELECT 1 FROM banners) THEN
            INSERT INTO banners (b_title, b_image_url, b_link_url, b_position, b_priority, b_status, b_created_at)
            VALUES
                ('Summer Sale 2024', 'https://via.placeholder.com/1200x400/FF6B6B/FFFFFF?text=Summer+Sale', '/products?category=sale', 'hero', 10, 'active', NOW()),
                ('New Arrivals', 'https://via.placeholder.com/1200x400/4ECDC4/FFFFFF?text=New+Arrivals', '/products?filter=new', 'hero', 9, 'active', NOW()),
                ('Hot Deals', 'https://via.placeholder.com/1200x400/FFE66D/333333?text=Hot+Deals', '/products?category=deals', 'hero', 8, 'active', NOW());
        END IF;
    END IF;
END $$;
