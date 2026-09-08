-- =============================================================================
-- V31: Create Wallet and Wallet Transaction tables for refund/return flow
-- =============================================================================

-- Wallet: Mỗi user có 1 ví (one-to-one)
CREATE TABLE IF NOT EXISTS wallets (
    w_id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    u_id            UUID NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    balance         NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    frozen_balance  NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    updated_at      TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT chk_wallets_balance_non_negative CHECK (balance >= 0),
    CONSTRAINT chk_wallets_frozen_non_negative CHECK (frozen_balance >= 0)
);

CREATE INDEX IF NOT EXISTS idx_wallets_user ON wallets(u_id);

-- Wallet Transactions: Lịch sử giao dịch ví
-- Types: REFUND_ORDER, REFUND_RETURN, TOPUP, DEBIT, PAYMENT
CREATE TABLE IF NOT EXISTS wallet_transactions (
    wt_id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    w_id            UUID NOT NULL REFERENCES wallets(w_id) ON DELETE CASCADE,
    amount          NUMERIC(15,2) NOT NULL,
    type            VARCHAR(30) NOT NULL,
    reference_id    UUID,
    description     TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet ON wallet_transactions(w_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_reference ON wallet_transactions(reference_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_type ON wallet_transactions(type);

-- Add return-related columns to orders table for tracking return processing
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='return_reason') THEN
        ALTER TABLE orders ADD COLUMN return_reason TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='return_images') THEN
        ALTER TABLE orders ADD COLUMN return_images TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='return_staff_note') THEN
        ALTER TABLE orders ADD COLUMN return_staff_note TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='refund_amount') THEN
        ALTER TABLE orders ADD COLUMN refund_amount NUMERIC(15,2) DEFAULT 0;
    END IF;
END $$;
