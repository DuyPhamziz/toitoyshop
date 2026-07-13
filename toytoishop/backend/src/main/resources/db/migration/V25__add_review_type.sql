-- V25: Add type column to comment table to separate comments (unlimited) from ratings (purchase required)
-- type: 'COMMENT' = user comment (no purchase required), 'RATING' = star rating (purchase required)

ALTER TABLE comment ADD COLUMN IF NOT EXISTS review_type VARCHAR(20) DEFAULT 'COMMENT';

-- Set default type for existing rows so they behave like comments (no purchase required)
UPDATE comment SET review_type = 'COMMENT' WHERE review_type IS NULL;

-- Add NOT NULL constraint after backfill
ALTER TABLE comment ALTER COLUMN review_type SET NOT NULL;
ALTER TABLE comment ALTER COLUMN review_type SET DEFAULT 'COMMENT';
