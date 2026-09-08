-- Ensure native enum type for users.role exists and convert legacy varchar values safely.
CREATE TYPE IF NOT EXISTS userrole AS ENUM ('ADMIN', 'CUSTOMER');

ALTER TABLE IF EXISTS users
    ALTER COLUMN role TYPE userrole
    USING UPPER(role::text)::userrole;
