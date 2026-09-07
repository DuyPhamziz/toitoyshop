-- V14: Add discount fields to orders table
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS voucher_code VARCHAR(50),
    ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(15,2) NOT NULL DEFAULT 0;
