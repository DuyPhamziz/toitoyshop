-- V15: Add missing current_usage column to promotion table
-- This column was defined in V13 but may not have been applied if V13 failed

ALTER TABLE promotion
    ADD COLUMN IF NOT EXISTS current_usage INTEGER NOT NULL DEFAULT 0;

-- Ensure the column is not null (in case default wasn't applied)
ALTER TABLE promotion
    ALTER COLUMN current_usage SET DEFAULT 0;

ALTER TABLE promotion
    ALTER COLUMN current_usage DROP NOT NULL;
