-- Replace current product catalog with realistic anime-focused products.
-- This migration deactivates old catalog entries, then seeds a consistent sellable catalog.

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'category')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product')
       OR NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant')
    THEN
        RETURN;
    END IF;

    -- Ensure target categories exist and stay active.
    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Scale Figure', 'figure', 'Scale figure va prize figure tu cac anime hot', TRUE, 1, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figure');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Nendoroid', 'nendoroid', 'Dong chibi de trung bay va qua tang', TRUE, 2, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'nendoroid');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Figma Action Figure', 'figma', 'Action figure co khop, tao pose da dang', TRUE, 3, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figma');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Gunpla Model Kit', 'model-kit', 'Model kit Gundam line HG RG MG cho fan mecha', TRUE, 4, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'model-kit');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Anime Merchandise', 'merchandise', 'Acrylic stand, poster, keychain va goods', TRUE, 5, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'merchandise');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Character Plush', 'plush', 'Thu bong nhan vat anime va game', TRUE, 6, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'plush');

    UPDATE category
    SET is_active = TRUE,
        updated_at = NOW()
    WHERE slug IN ('figure', 'nendoroid', 'figma', 'model-kit', 'merchandise', 'plush');

    -- Deactivate old catalog so frontend only sees fresh realistic products.
    UPDATE product
    SET is_active = FALSE,
        deleted_at = COALESCE(deleted_at, NOW())
    WHERE deleted_at IS NULL;

    UPDATE product_variant
    SET is_active = FALSE,
        deleted_at = COALESCE(deleted_at, NOW())
    WHERE deleted_at IS NULL;

    -- Upsert new realistic product catalog by slug.
    WITH seed_catalog(name, slug, category_slug, description, import_price, sale_price, stock_qty, image_url) AS (
        VALUES
            ('Figure Satoru Gojo 1/7 Deluxe - Jujutsu Kaisen', 'gojo-17-deluxe-jjk', 'figure', 'Figure cao cap cua Gojo voi de hieu ung vo han', 1280000::numeric, 1690000::numeric, 32, '/images/placeholder.svg'),
            ('Figure Ryomen Sukuna Throne Ver - Jujutsu Kaisen', 'sukuna-throne-ver-jjk', 'figure', 'Sukuna pose ngai vang, phu hop trung bay doi voi Gojo', 1380000::numeric, 1790000::numeric, 28, '/images/placeholder.svg'),
            ('Figure Yuji Itadori Black Flash - Jujutsu Kaisen', 'yuji-black-flash-jjk', 'figure', 'Figure Yuji voi hieu ung don danh Black Flash', 980000::numeric, 1320000::numeric, 34, '/images/placeholder.svg'),
            ('Figure Tanjiro Hinokami Kagura - Demon Slayer', 'tanjiro-hinokami-ds', 'figure', 'Tanjiro pose ky nang Hinokami, den va lua ro net', 1080000::numeric, 1450000::numeric, 36, '/images/placeholder.svg'),
            ('Figure Kyojuro Rengoku Mugen Train - Demon Slayer', 'rengoku-mugen-train-ds', 'figure', 'Rengoku ban gioi han inspired bo phim Mugen Train', 1240000::numeric, 1620000::numeric, 24, '/images/placeholder.svg'),
            ('Figure Luffy Gear 5 Awakening - One Piece', 'luffy-gear-5-awakening-op', 'figure', 'San pham hot nhat One Piece voi cloud effect', 1480000::numeric, 1920000::numeric, 30, '/images/placeholder.svg'),
            ('Figure Roronoa Zoro Enma Slash - One Piece', 'zoro-enma-slash-op', 'figure', 'Zoro voi thanh Enma va hieu ung chem 3D', 1360000::numeric, 1780000::numeric, 27, '/images/placeholder.svg'),
            ('Figure Frieren Journey End 1/7 - Frieren', 'frieren-journey-end-17', 'figure', 'Figure Frieren phong cach tinh te, ton mau pastel', 1190000::numeric, 1560000::numeric, 22, '/images/placeholder.svg'),

            ('Nendoroid Anya Forger School Uniform - Spy x Family', 'nendo-anya-school-sxf', 'nendoroid', 'Mau nendoroid Anya ban truong hoc, phu kien phong phu', 520000::numeric, 760000::numeric, 52, '/images/placeholder.svg'),
            ('Nendoroid Loid Forger Casual - Spy x Family', 'nendo-loid-casual-sxf', 'nendoroid', 'Loid ban casual de ghep cap voi Anya va Yor', 540000::numeric, 790000::numeric, 44, '/images/placeholder.svg'),
            ('Nendoroid Nezuko Kamado Box Ver - Demon Slayer', 'nendo-nezuko-box-ds', 'nendoroid', 'Nezuko phien ban hop go, item qua tang ban chay', 510000::numeric, 740000::numeric, 48, '/images/placeholder.svg'),
            ('Nendoroid Hitori Gotoh Stage Ver - Bocchi the Rock', 'nendo-bocchi-stage-btr', 'nendoroid', 'Nendoroid Bocchi voi guitar va stage parts', 530000::numeric, 770000::numeric, 35, '/images/placeholder.svg'),

            ('Figma Levi Ackerman Final Season - Attack on Titan', 'figma-levi-final-aot', 'figma', 'Figma Levi voi bo co dong 3D gear day du', 1020000::numeric, 1390000::numeric, 26, '/images/placeholder.svg'),
            ('Figma Asuka Langley Shikinami - Evangelion', 'figma-asuka-eva', 'figma', 'Figma Asuka dong co khop cao cap cho fan EVA', 980000::numeric, 1340000::numeric, 20, '/images/placeholder.svg'),
            ('Figma Yor Forger Thorn Princess - Spy x Family', 'figma-yor-thorn-sxf', 'figma', 'Yor action figure voi vu khi kim nhon dac trung', 990000::numeric, 1360000::numeric, 23, '/images/placeholder.svg'),

            ('RG RX-93 Nu Gundam 1/144', 'rg-rx93-nu-gundam-1144', 'model-kit', 'Gunpla RG RX-93 chi tiet cao va khung ben', 760000::numeric, 1020000::numeric, 42, '/images/placeholder.svg'),
            ('RG MSN-04 Sazabi 1/144', 'rg-msn04-sazabi-1144', 'model-kit', 'Sazabi RG doi xung voi Nu Gundam trong bo UC', 920000::numeric, 1210000::numeric, 34, '/images/placeholder.svg'),
            ('MG Freedom Gundam 2.0 1/100', 'mg-freedom-gundam-20', 'model-kit', 'MG Freedom 2.0 can bang tot cho fan moi choi MG', 980000::numeric, 1290000::numeric, 29, '/images/placeholder.svg'),
            ('MGEX Strike Freedom Gundam 1/100', 'mgex-strike-freedom-1100', 'model-kit', 'MGEX premium line, phu hop khach hang cao cap', 2190000::numeric, 2860000::numeric, 16, '/images/placeholder.svg'),

            ('Acrylic Stand Set Jujutsu Kaisen Vol.1', 'acrylic-stand-jjk-vol1', 'merchandise', 'Set acrylic stand gom Gojo, Yuji, Megumi, Nobara', 180000::numeric, 280000::numeric, 80, '/images/placeholder.svg'),
            ('One Piece Wanted Poster Premium Set 12pcs', 'wanted-poster-op-12pcs', 'merchandise', 'Poster wanted phong cach vintage de decor phong', 150000::numeric, 230000::numeric, 90, '/images/placeholder.svg'),
            ('Demon Slayer Metal Keychain Box 8pcs', 'metal-keychain-ds-8pcs', 'merchandise', 'Bo keychain hop kim loai phu hop mua combo', 140000::numeric, 210000::numeric, 95, '/images/placeholder.svg'),
            ('Display Base LED 15cm for Figure', 'display-base-led-15cm', 'merchandise', 'Chan de LED 15cm cho scale figure va figma', 120000::numeric, 185000::numeric, 120, '/images/placeholder.svg'),

            ('Plush Anya Forger 28cm - Spy x Family', 'plush-anya-28cm-sxf', 'plush', 'Thu bong Anya 28cm mem, ban qua tang rat tot', 240000::numeric, 360000::numeric, 58, '/images/placeholder.svg'),
            ('Plush Totoro Classic 35cm - Ghibli', 'plush-totoro-35cm-ghibli', 'plush', 'Totoro co dien ban 35cm, giu form tot', 260000::numeric, 390000::numeric, 50, '/images/placeholder.svg'),
            ('Plush Pochita Chainsaw Man 25cm', 'plush-pochita-25cm-csm', 'plush', 'Pochita size 25cm, chat lieu bong min', 220000::numeric, 340000::numeric, 54, '/images/placeholder.svg')
    ),
    existing_target AS (
        SELECT p.product_id, p.slug
        FROM product p
        JOIN seed_catalog s ON s.slug = p.slug
    ),
    update_target AS (
        UPDATE product p
        SET name = s.name,
            description = s.description,
            category_id = c.category_id,
            is_active = TRUE,
            deleted_at = NULL
        FROM seed_catalog s
        JOIN category c ON c.slug = s.category_slug
        WHERE p.slug = s.slug
        RETURNING p.product_id, p.slug
    )
    INSERT INTO product (product_id, name, slug, description, category_id, is_active, created_at)
    SELECT gen_random_uuid(), s.name, s.slug, s.description, c.category_id, TRUE, NOW()
    FROM seed_catalog s
    JOIN category c ON c.slug = s.category_slug
    LEFT JOIN existing_target e ON e.slug = s.slug
    WHERE e.product_id IS NULL;

    -- Insert one fresh standard variant for each seeded product.
    WITH seed_catalog(slug, sale_price) AS (
        VALUES
            ('gojo-17-deluxe-jjk', 1690000::numeric),
            ('sukuna-throne-ver-jjk', 1790000::numeric),
            ('yuji-black-flash-jjk', 1320000::numeric),
            ('tanjiro-hinokami-ds', 1450000::numeric),
            ('rengoku-mugen-train-ds', 1620000::numeric),
            ('luffy-gear-5-awakening-op', 1920000::numeric),
            ('zoro-enma-slash-op', 1780000::numeric),
            ('frieren-journey-end-17', 1560000::numeric),
            ('nendo-anya-school-sxf', 760000::numeric),
            ('nendo-loid-casual-sxf', 790000::numeric),
            ('nendo-nezuko-box-ds', 740000::numeric),
            ('nendo-bocchi-stage-btr', 770000::numeric),
            ('figma-levi-final-aot', 1390000::numeric),
            ('figma-asuka-eva', 1340000::numeric),
            ('figma-yor-thorn-sxf', 1360000::numeric),
            ('rg-rx93-nu-gundam-1144', 1020000::numeric),
            ('rg-msn04-sazabi-1144', 1210000::numeric),
            ('mg-freedom-gundam-20', 1290000::numeric),
            ('mgex-strike-freedom-1100', 2860000::numeric),
            ('acrylic-stand-jjk-vol1', 280000::numeric),
            ('wanted-poster-op-12pcs', 230000::numeric),
            ('metal-keychain-ds-8pcs', 210000::numeric),
            ('display-base-led-15cm', 185000::numeric),
            ('plush-anya-28cm-sxf', 360000::numeric),
            ('plush-totoro-35cm-ghibli', 390000::numeric),
            ('plush-pochita-25cm-csm', 340000::numeric)
    )
    INSERT INTO product_variant (variant_id, product_id, version, sku, price, sale_price, is_active, created_at)
    SELECT
        gen_random_uuid(),
        p.product_id,
        'STANDARD',
        UPPER(REPLACE(p.slug, '-', '_')) || '_STD_2026',
        s.sale_price,
        s.sale_price,
        TRUE,
        NOW()
    FROM seed_catalog s
    JOIN product p ON p.slug = s.slug
    WHERE NOT EXISTS (
        SELECT 1
        FROM product_variant pv
        WHERE pv.product_id = p.product_id
          AND pv.deleted_at IS NULL
          AND pv.is_active = TRUE
    );

    -- Ensure all active variants of seeded products are active and not deleted.
    UPDATE product_variant pv
    SET is_active = TRUE,
        deleted_at = NULL
    FROM product p
    WHERE pv.product_id = p.product_id
      AND p.slug IN (
        'gojo-17-deluxe-jjk','sukuna-throne-ver-jjk','yuji-black-flash-jjk','tanjiro-hinokami-ds',
        'rengoku-mugen-train-ds','luffy-gear-5-awakening-op','zoro-enma-slash-op','frieren-journey-end-17',
        'nendo-anya-school-sxf','nendo-loid-casual-sxf','nendo-nezuko-box-ds','nendo-bocchi-stage-btr',
        'figma-levi-final-aot','figma-asuka-eva','figma-yor-thorn-sxf','rg-rx93-nu-gundam-1144',
        'rg-msn04-sazabi-1144','mg-freedom-gundam-20','mgex-strike-freedom-1100','acrylic-stand-jjk-vol1',
        'wanted-poster-op-12pcs','metal-keychain-ds-8pcs','display-base-led-15cm',
        'plush-anya-28cm-sxf','plush-totoro-35cm-ghibli','plush-pochita-25cm-csm'
      );

    -- Price history for products that do not yet have a price record.
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'price') THEN
        WITH seed_catalog(slug, import_price, sale_price) AS (
            VALUES
                ('gojo-17-deluxe-jjk', 1280000::numeric, 1690000::numeric),
                ('sukuna-throne-ver-jjk', 1380000::numeric, 1790000::numeric),
                ('yuji-black-flash-jjk', 980000::numeric, 1320000::numeric),
                ('tanjiro-hinokami-ds', 1080000::numeric, 1450000::numeric),
                ('rengoku-mugen-train-ds', 1240000::numeric, 1620000::numeric),
                ('luffy-gear-5-awakening-op', 1480000::numeric, 1920000::numeric),
                ('zoro-enma-slash-op', 1360000::numeric, 1780000::numeric),
                ('frieren-journey-end-17', 1190000::numeric, 1560000::numeric),
                ('nendo-anya-school-sxf', 520000::numeric, 760000::numeric),
                ('nendo-loid-casual-sxf', 540000::numeric, 790000::numeric),
                ('nendo-nezuko-box-ds', 510000::numeric, 740000::numeric),
                ('nendo-bocchi-stage-btr', 530000::numeric, 770000::numeric),
                ('figma-levi-final-aot', 1020000::numeric, 1390000::numeric),
                ('figma-asuka-eva', 980000::numeric, 1340000::numeric),
                ('figma-yor-thorn-sxf', 990000::numeric, 1360000::numeric),
                ('rg-rx93-nu-gundam-1144', 760000::numeric, 1020000::numeric),
                ('rg-msn04-sazabi-1144', 920000::numeric, 1210000::numeric),
                ('mg-freedom-gundam-20', 980000::numeric, 1290000::numeric),
                ('mgex-strike-freedom-1100', 2190000::numeric, 2860000::numeric),
                ('acrylic-stand-jjk-vol1', 180000::numeric, 280000::numeric),
                ('wanted-poster-op-12pcs', 150000::numeric, 230000::numeric),
                ('metal-keychain-ds-8pcs', 140000::numeric, 210000::numeric),
                ('display-base-led-15cm', 120000::numeric, 185000::numeric),
                ('plush-anya-28cm-sxf', 240000::numeric, 360000::numeric),
                ('plush-totoro-35cm-ghibli', 260000::numeric, 390000::numeric),
                ('plush-pochita-25cm-csm', 220000::numeric, 340000::numeric)
        )
        INSERT INTO price (price_id, variant_id, import_price, sale_price, created_at)
        SELECT gen_random_uuid(), pv.variant_id, s.import_price, s.sale_price, NOW()
        FROM seed_catalog s
        JOIN product p ON p.slug = s.slug
        JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL AND pv.is_active = TRUE
        WHERE NOT EXISTS (SELECT 1 FROM price pr WHERE pr.variant_id = pv.variant_id);
    END IF;

    -- Main image placeholder for products without image.
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
        INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
        SELECT gen_random_uuid(), pv.variant_id, '/images/placeholder.svg', TRUE, NOW()
        FROM product p
        JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL AND pv.is_active = TRUE
        WHERE p.deleted_at IS NULL
          AND p.is_active = TRUE
          AND p.slug IN (
            'gojo-17-deluxe-jjk','sukuna-throne-ver-jjk','yuji-black-flash-jjk','tanjiro-hinokami-ds',
            'rengoku-mugen-train-ds','luffy-gear-5-awakening-op','zoro-enma-slash-op','frieren-journey-end-17',
            'nendo-anya-school-sxf','nendo-loid-casual-sxf','nendo-nezuko-box-ds','nendo-bocchi-stage-btr',
            'figma-levi-final-aot','figma-asuka-eva','figma-yor-thorn-sxf','rg-rx93-nu-gundam-1144',
            'rg-msn04-sazabi-1144','mg-freedom-gundam-20','mgex-strike-freedom-1100','acrylic-stand-jjk-vol1',
            'wanted-poster-op-12pcs','metal-keychain-ds-8pcs','display-base-led-15cm',
            'plush-anya-28cm-sxf','plush-totoro-35cm-ghibli','plush-pochita-25cm-csm'
          )
          AND NOT EXISTS (SELECT 1 FROM image_product ip WHERE ip.variant_id = pv.variant_id);
    END IF;

    -- Ensure a default warehouse and stock for all active seeded variants.
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse') THEN
        INSERT INTO warehouse (warehouse_id, name, location, created_at)
        SELECT gen_random_uuid(), 'Default Warehouse', 'HCM Main Warehouse', NOW()
        WHERE NOT EXISTS (SELECT 1 FROM warehouse WHERE LOWER(name) = 'default warehouse');
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inventory')
       AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse')
    THEN
        WITH seed_stock(slug, stock_qty) AS (
            VALUES
                ('gojo-17-deluxe-jjk', 32),
                ('sukuna-throne-ver-jjk', 28),
                ('yuji-black-flash-jjk', 34),
                ('tanjiro-hinokami-ds', 36),
                ('rengoku-mugen-train-ds', 24),
                ('luffy-gear-5-awakening-op', 30),
                ('zoro-enma-slash-op', 27),
                ('frieren-journey-end-17', 22),
                ('nendo-anya-school-sxf', 52),
                ('nendo-loid-casual-sxf', 44),
                ('nendo-nezuko-box-ds', 48),
                ('nendo-bocchi-stage-btr', 35),
                ('figma-levi-final-aot', 26),
                ('figma-asuka-eva', 20),
                ('figma-yor-thorn-sxf', 23),
                ('rg-rx93-nu-gundam-1144', 42),
                ('rg-msn04-sazabi-1144', 34),
                ('mg-freedom-gundam-20', 29),
                ('mgex-strike-freedom-1100', 16),
                ('acrylic-stand-jjk-vol1', 80),
                ('wanted-poster-op-12pcs', 90),
                ('metal-keychain-ds-8pcs', 95),
                ('display-base-led-15cm', 120),
                ('plush-anya-28cm-sxf', 58),
                ('plush-totoro-35cm-ghibli', 50),
                ('plush-pochita-25cm-csm', 54)
        ),
        selected_warehouse AS (
            SELECT warehouse_id
            FROM warehouse
            WHERE LOWER(name) = 'default warehouse'
            ORDER BY created_at ASC NULLS LAST, warehouse_id ASC
            LIMIT 1
        )
        INSERT INTO inventory (warehouse_id, variant_id, quantity, reserved_quantity, updated_at)
        SELECT w.warehouse_id, pv.variant_id, s.stock_qty, 0, NOW()
        FROM seed_stock s
        JOIN product p ON p.slug = s.slug
        JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL AND pv.is_active = TRUE
        CROSS JOIN selected_warehouse w
        ON CONFLICT (warehouse_id, variant_id)
        DO UPDATE SET
            quantity = EXCLUDED.quantity,
            reserved_quantity = 0,
            updated_at = NOW();
    END IF;
END $$;