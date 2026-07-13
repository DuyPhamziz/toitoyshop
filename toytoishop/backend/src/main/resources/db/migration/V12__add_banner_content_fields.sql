-- V12: Add rich content fields to banners table
-- subtitle, description, cta_text, cta_link

ALTER TABLE banners
    ADD COLUMN IF NOT EXISTS b_subtitle VARCHAR(100),
    ADD COLUMN IF NOT EXISTS b_description TEXT,
    ADD COLUMN IF NOT EXISTS b_cta_text VARCHAR(50),
    ADD COLUMN IF NOT EXISTS b_cta_link TEXT;
