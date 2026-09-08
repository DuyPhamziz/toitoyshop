CREATE TABLE IF NOT EXISTS roles (
    r_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    r_name VARCHAR(40) NOT NULL UNIQUE,
    r_note VARCHAR(100)
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'roles'
          AND constraint_name = 'roles_name_whitelist_chk'
    ) THEN
        ALTER TABLE roles
            ADD CONSTRAINT roles_name_whitelist_chk
            CHECK (LOWER(r_name) IN ('admin', 'staff', 'customer'));
    END IF;
END $$;

UPDATE roles
SET r_name = LOWER(TRIM(r_name))
WHERE r_name IS NOT NULL;

DELETE FROM roles
WHERE LOWER(r_name) NOT IN ('admin', 'staff', 'customer');

INSERT INTO roles (r_id, r_name, r_note)
SELECT gen_random_uuid(), 'admin', 'Administrator role'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE LOWER(r_name) = 'admin');

INSERT INTO roles (r_id, r_name, r_note)
SELECT gen_random_uuid(), 'staff', 'Staff role'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE LOWER(r_name) = 'staff');

INSERT INTO roles (r_id, r_name, r_note)
SELECT gen_random_uuid(), 'customer', 'Customer role'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE LOWER(r_name) = 'customer');

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role_id UUID;

DO $$
DECLARE
    v_admin UUID;
    v_staff UUID;
    v_customer UUID;
BEGIN
    SELECT r_id INTO v_admin FROM roles WHERE LOWER(r_name) = 'admin' LIMIT 1;
    SELECT r_id INTO v_staff FROM roles WHERE LOWER(r_name) = 'staff' LIMIT 1;
    SELECT r_id INTO v_customer FROM roles WHERE LOWER(r_name) = 'customer' LIMIT 1;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'users'
          AND column_name = 'role'
    ) THEN
        UPDATE users
        SET role_id = CASE UPPER(role::text)
            WHEN 'ADMIN' THEN v_admin
            WHEN 'STAFF' THEN v_staff
            WHEN 'CUSTOMER' THEN v_customer
            ELSE v_customer
        END
        WHERE role_id IS NULL;
    END IF;

    UPDATE users
    SET role_id = v_customer
    WHERE role_id IS NULL;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'users'
          AND constraint_name = 'users_role_id_fkey'
    ) THEN
        ALTER TABLE users
            ADD CONSTRAINT users_role_id_fkey
            FOREIGN KEY (role_id)
            REFERENCES roles (r_id);
    END IF;
END $$;

ALTER TABLE users
    ALTER COLUMN role_id SET NOT NULL;

ALTER TABLE users
    DROP COLUMN IF EXISTS role;
