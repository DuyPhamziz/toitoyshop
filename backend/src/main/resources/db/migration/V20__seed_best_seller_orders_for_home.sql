-- Seed successful sales orders for realistic top-selling products on home page.
-- Idempotent: runs once by checking seed notes.

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'users')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'orders')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'order_detail')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant')
    THEN
        RETURN;
    END IF;

    IF EXISTS (SELECT 1 FROM orders WHERE note LIKE 'seed-best-seller-2026-%') THEN
        RETURN;
    END IF;

    WITH user_pick AS (
        SELECT u.user_id, COALESCE(u.username, 'customer') AS username, COALESCE(u.phone, '0900000000') AS phone
        FROM users u
        ORDER BY u.created_at NULLS LAST, u.user_id
        LIMIT 1
    ),
    order_templates(idx, status, note_tag) AS (
        VALUES
            (1, 'COMPLETED', 'seed-best-seller-2026-01'),
            (2, 'COMPLETED', 'seed-best-seller-2026-02'),
            (3, 'DELIVERED', 'seed-best-seller-2026-03'),
            (4, 'PAID', 'seed-best-seller-2026-04'),
            (5, 'SHIPPED', 'seed-best-seller-2026-05'),
            (6, 'COMPLETED', 'seed-best-seller-2026-06'),
            (7, 'DELIVERED', 'seed-best-seller-2026-07'),
            (8, 'PAID', 'seed-best-seller-2026-08'),
            (9, 'COMPLETED', 'seed-best-seller-2026-09'),
            (10, 'SHIPPED', 'seed-best-seller-2026-10')
    )
    INSERT INTO orders (
        order_id,
        user_id,
        total_amount,
        status,
        shipping_fee,
        shipping_address,
        shipping_phone,
        shipping_name,
        order_date,
        note
    )
    SELECT
        gen_random_uuid(),
        u.user_id,
        0,
        t.status,
        30000,
        '123 Anime Street, Ho Chi Minh City',
        u.phone,
        u.username,
        NOW() - (t.idx || ' days')::interval,
        t.note_tag
    FROM user_pick u
    CROSS JOIN order_templates t;

    WITH product_price AS (
        SELECT
            p.slug,
            pv.variant_id,
            COALESCE(pr.sale_price, pv.price, 0) AS unit_price
        FROM product p
        JOIN product_variant pv ON pv.product_id = p.product_id
        LEFT JOIN LATERAL (
            SELECT price.sale_price
            FROM price
            WHERE price.variant_id = pv.variant_id
            ORDER BY price.created_at DESC NULLS LAST, price.price_id DESC
            LIMIT 1
        ) pr ON TRUE
        WHERE p.deleted_at IS NULL
          AND p.is_active = TRUE
          AND pv.deleted_at IS NULL
          AND pv.is_active = TRUE
    ),
    item_templates(note_tag, slug, qty) AS (
        VALUES
            ('seed-best-seller-2026-01', 'gojo-17-deluxe-jjk', 2),
            ('seed-best-seller-2026-01', 'sukuna-throne-ver-jjk', 1),
            ('seed-best-seller-2026-01', 'acrylic-stand-jjk-vol1', 3),

            ('seed-best-seller-2026-02', 'luffy-gear-5-awakening-op', 2),
            ('seed-best-seller-2026-02', 'zoro-enma-slash-op', 1),
            ('seed-best-seller-2026-02', 'wanted-poster-op-12pcs', 2),

            ('seed-best-seller-2026-03', 'tanjiro-hinokami-ds', 2),
            ('seed-best-seller-2026-03', 'rengoku-mugen-train-ds', 1),
            ('seed-best-seller-2026-03', 'metal-keychain-ds-8pcs', 2),

            ('seed-best-seller-2026-04', 'nendo-anya-school-sxf', 2),
            ('seed-best-seller-2026-04', 'nendo-loid-casual-sxf', 1),
            ('seed-best-seller-2026-04', 'plush-anya-28cm-sxf', 2),

            ('seed-best-seller-2026-05', 'rg-rx93-nu-gundam-1144', 2),
            ('seed-best-seller-2026-05', 'rg-msn04-sazabi-1144', 1),
            ('seed-best-seller-2026-05', 'display-base-led-15cm', 2),

            ('seed-best-seller-2026-06', 'mgex-strike-freedom-1100', 1),
            ('seed-best-seller-2026-06', 'mg-freedom-gundam-20', 1),
            ('seed-best-seller-2026-06', 'display-base-led-15cm', 1),

            ('seed-best-seller-2026-07', 'gojo-17-deluxe-jjk', 1),
            ('seed-best-seller-2026-07', 'yuji-black-flash-jjk', 2),
            ('seed-best-seller-2026-07', 'acrylic-stand-jjk-vol1', 2),

            ('seed-best-seller-2026-08', 'nendo-nezuko-box-ds', 2),
            ('seed-best-seller-2026-08', 'tanjiro-hinokami-ds', 1),
            ('seed-best-seller-2026-08', 'metal-keychain-ds-8pcs', 1),

            ('seed-best-seller-2026-09', 'luffy-gear-5-awakening-op', 1),
            ('seed-best-seller-2026-09', 'zoro-enma-slash-op', 2),
            ('seed-best-seller-2026-09', 'wanted-poster-op-12pcs', 2),

            ('seed-best-seller-2026-10', 'plush-anya-28cm-sxf', 2),
            ('seed-best-seller-2026-10', 'plush-totoro-35cm-ghibli', 2),
            ('seed-best-seller-2026-10', 'plush-pochita-25cm-csm', 2)
    )
    INSERT INTO order_detail (order_id, variant_id, unit_price, quantity)
    SELECT
        o.order_id,
        p.variant_id,
        p.unit_price,
        i.qty
    FROM item_templates i
    JOIN orders o ON o.note = i.note_tag
    JOIN product_price p ON p.slug = i.slug
    WHERE NOT EXISTS (
        SELECT 1
        FROM order_detail od
        WHERE od.order_id = o.order_id
          AND od.variant_id = p.variant_id
    );

    UPDATE orders o
    SET total_amount = COALESCE((
            SELECT SUM(od.unit_price * od.quantity)
            FROM order_detail od
            WHERE od.order_id = o.order_id
        ), 0) + COALESCE(o.shipping_fee, 0)
    WHERE o.note LIKE 'seed-best-seller-2026-%';
END $$;