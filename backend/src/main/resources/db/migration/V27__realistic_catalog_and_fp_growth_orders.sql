-- V27: Replace placeholder product names with a realistic anime/toy catalog
-- and seed order baskets that are strong enough for FP-Growth mining.

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'category') THEN
        RETURN;
    END IF;

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Figure', 'figure', 'Scale figures from popular anime and game IPs', TRUE, 1, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figure');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Nendoroid', 'nendoroid', 'Cute chibi figures and collectible desk toys', TRUE, 2, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'nendoroid');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Figma', 'figma', 'Highly articulated action figures', TRUE, 3, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figma');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Model Kit', 'model-kit', 'Gunpla and mecha model kits', TRUE, 4, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'model-kit');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Merchandise', 'merchandise', 'Anime lifestyle goods and add-on items', TRUE, 5, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'merchandise');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Plush', 'plush', 'Licensed character plush toys', TRUE, 6, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'plush');
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product') THEN
        RETURN;
    END IF;

    -- Rename obvious placeholder products if they exist.
    WITH seed_catalog(rn, name, slug, description, category_slug, import_price, sale_price, stock_qty) AS (
        VALUES
            (1, 'Figure Satoru Gojo Infinity Void Ver - Jujutsu Kaisen', 'gojo-infinity-void-jjk', 'Premium display figure with powerful aura effect base', 'figure', 1280000::numeric, 1690000::numeric, 28),
            (2, 'Figure Ryomen Sukuna Throne Ver - Jujutsu Kaisen', 'sukuna-throne-jjk', 'Collector figure with throne pose and cursed energy sculpt', 'figure', 1380000::numeric, 1790000::numeric, 24),
            (3, 'Figure Yuji Itadori Black Flash - Jujutsu Kaisen', 'yuji-black-flash-jjk', 'Dynamic combat pose from the Black Flash scene', 'figure', 980000::numeric, 1320000::numeric, 36),
            (4, 'Figure Tanjiro Kamado Hinokami Kagura - Demon Slayer', 'tanjiro-hinokami-ds', 'Popular hero figure with flame effect base', 'figure', 1080000::numeric, 1450000::numeric, 32),
            (5, 'Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'rengoku-flame-hashira-ds', 'High demand companion piece for Tanjiro displays', 'figure', 1240000::numeric, 1620000::numeric, 26),
            (6, 'Figure Monkey D. Luffy Gear 5 Awakening - One Piece', 'luffy-gear-5-op', 'Best selling modern One Piece form with cloud effect', 'figure', 1480000::numeric, 1920000::numeric, 30),
            (7, 'Figure Roronoa Zoro King of Hell - One Piece', 'zoro-king-of-hell-op', 'Sword display figure with strong bundle potential', 'figure', 1360000::numeric, 1780000::numeric, 26),
            (8, 'Figure Frieren Journey End - Frieren', 'frieren-journey-end', 'Elegant figure with soft color palette and calm pose', 'figure', 1190000::numeric, 1560000::numeric, 22),
            (9, 'Nendoroid Anya Forger School Uniform - Spy x Family', 'anya-school-uniform-sxf', 'Cute desk-top item and gift-friendly best seller', 'nendoroid', 520000::numeric, 760000::numeric, 48),
            (10, 'Nendoroid Loid Forger Casual Ver - Spy x Family', 'loid-casual-sxf', 'Matches with Anya for family bundle sets', 'nendoroid', 540000::numeric, 790000::numeric, 42),
            (11, 'Nendoroid Nezuko Kamado Box Ver - Demon Slayer', 'nezuko-box-ver-ds', 'Evergreen chibi figure from Demon Slayer', 'nendoroid', 510000::numeric, 740000::numeric, 44),
            (12, 'Figma Levi Ackerman Final Season - Attack on Titan', 'levi-final-season-aot', 'Articulated action figure for dynamic pose collectors', 'figma', 1020000::numeric, 1390000::numeric, 24),
            (13, 'Figma Yor Forger Thorn Princess - Spy x Family', 'yor-thorn-princess-sxf', 'Popular action figure with signature weapon set', 'figma', 990000::numeric, 1360000::numeric, 22),
            (14, 'Figma Asuka Shikinami Langley - Evangelion', 'asuka-shikinami-eva', 'Classic fan-favorite from Evangelion', 'figma', 980000::numeric, 1340000::numeric, 20),
            (15, 'RG RX-93 Nu Gundam 1/144', 'rg-nu-gundam-1144', 'Core Gunpla recommendation with strong market demand', 'model-kit', 760000::numeric, 1020000::numeric, 38),
            (16, 'RG MSN-04 Sazabi 1/144', 'rg-sazabi-1144', 'Premium real grade mecha kit for UC collectors', 'model-kit', 920000::numeric, 1210000::numeric, 34),
            (17, 'MG Freedom Gundam 2.0 1/100', 'mg-freedom-20', 'Reliable entry to premium master grade lineup', 'model-kit', 980000::numeric, 1290000::numeric, 30),
            (18, 'MGEX Strike Freedom Gundam 1/100', 'mgex-strike-freedom-1100', 'High-ticket premium model kit and display piece', 'model-kit', 2190000::numeric, 2860000::numeric, 16),
            (19, 'Jujutsu Kaisen Acrylic Stand Set Vol.1', 'jjk-acrylic-stand-vol1', 'Affordable cross-sell item for figure buyers', 'merchandise', 180000::numeric, 280000::numeric, 90),
            (20, 'One Piece Wanted Poster Premium Set', 'op-wanted-poster-premium', 'Wall decor add-on for One Piece fans', 'merchandise', 150000::numeric, 230000::numeric, 92),
            (21, 'Demon Slayer Metal Keychain Box Set', 'ds-metal-keychain-box', 'Impulse-buy accessory that pairs well with figures', 'merchandise', 140000::numeric, 210000::numeric, 95),
            (22, 'Display Base LED 15cm for Figure', 'display-base-led-15cm', 'Useful upgrade accessory for premium displays', 'merchandise', 120000::numeric, 185000::numeric, 120),
            (23, 'Plush Anya Forger 28cm - Spy x Family', 'anya-plush-28cm', 'Top gift item with broad appeal', 'plush', 240000::numeric, 360000::numeric, 58),
            (24, 'Plush Totoro Classic 35cm - Ghibli', 'totoro-plush-35cm', 'Classic plush with steady evergreen demand', 'plush', 260000::numeric, 390000::numeric, 50),
            (25, 'Plush Pochita 25cm - Chainsaw Man', 'pochita-plush-25cm', 'Cute mascot plush with strong fandom demand', 'plush', 220000::numeric, 340000::numeric, 54),
            (26, 'Figure Denji Chainsaw Form - Chainsaw Man', 'denji-chainsaw-form-csm', 'Action figure for modern shonen collectors', 'figure', 1180000::numeric, 1540000::numeric, 20),
            (27, 'Figure Power Blood Fiend - Chainsaw Man', 'power-blood-fiend-csm', 'Companion figure for Chainsaw Man shelves', 'figure', 1160000::numeric, 1510000::numeric, 18),
            (28, 'Figure Hoshino Ai Stage Ver - Oshi no Ko', 'hoshino-ai-stage-osk', 'Stage-themed idol figure with strong visual appeal', 'figure', 1240000::numeric, 1630000::numeric, 20),
            (29, 'Acrylic Stand Set - Oshi no Ko', 'oshi-no-ko-acrylic-stand', 'Small add-on item to lift basket value', 'merchandise', 160000::numeric, 250000::numeric, 80),
            (30, 'Figure Fern Staff Ver - Frieren', 'fern-staff-frieren', 'Secondary character figure for Frieren display sets', 'figure', 1100000::numeric, 1470000::numeric, 24)
    ),
    placeholders AS (
        SELECT
            p.product_id,
            row_number() OVER (ORDER BY COALESCE(p.created_at, NOW()), p.product_id) AS rn
        FROM product p
        WHERE p.deleted_at IS NULL
          AND (
                lower(coalesce(p.name, '')) ~ 'anime figure\s*#\d+'
             OR lower(coalesce(p.name, '')) LIKE 'premium figure %'
             OR lower(coalesce(p.name, '')) LIKE 'mo hinh anime cao cap phien ban %'
             OR lower(coalesce(p.name, '')) LIKE 'anime figure %'
             OR lower(coalesce(p.name, '')) LIKE 'premium figure%'
          )
    )
    UPDATE product p
    SET name = s.name,
        slug = s.slug,
        description = s.description,
        category_id = c.category_id,
        is_active = TRUE,
        deleted_at = NULL
    FROM placeholders ph
    JOIN seed_catalog s ON s.rn = ph.rn
    JOIN category c ON c.slug = s.category_slug
    WHERE p.product_id = ph.product_id;

    WITH seed_catalog(rn, name, slug, description, category_slug, import_price, sale_price, stock_qty) AS (
        VALUES
            (1, 'Figure Satoru Gojo Infinity Void Ver - Jujutsu Kaisen', 'gojo-infinity-void-jjk', 'Premium display figure with powerful aura effect base', 'figure', 1280000::numeric, 1690000::numeric, 28),
            (2, 'Figure Ryomen Sukuna Throne Ver - Jujutsu Kaisen', 'sukuna-throne-jjk', 'Collector figure with throne pose and cursed energy sculpt', 'figure', 1380000::numeric, 1790000::numeric, 24),
            (3, 'Figure Yuji Itadori Black Flash - Jujutsu Kaisen', 'yuji-black-flash-jjk', 'Dynamic combat pose from the Black Flash scene', 'figure', 980000::numeric, 1320000::numeric, 36),
            (4, 'Figure Tanjiro Kamado Hinokami Kagura - Demon Slayer', 'tanjiro-hinokami-ds', 'Popular hero figure with flame effect base', 'figure', 1080000::numeric, 1450000::numeric, 32),
            (5, 'Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'rengoku-flame-hashira-ds', 'High demand companion piece for Tanjiro displays', 'figure', 1240000::numeric, 1620000::numeric, 26),
            (6, 'Figure Monkey D. Luffy Gear 5 Awakening - One Piece', 'luffy-gear-5-op', 'Best selling modern One Piece form with cloud effect', 'figure', 1480000::numeric, 1920000::numeric, 30),
            (7, 'Figure Roronoa Zoro King of Hell - One Piece', 'zoro-king-of-hell-op', 'Sword display figure with strong bundle potential', 'figure', 1360000::numeric, 1780000::numeric, 26),
            (8, 'Figure Frieren Journey End - Frieren', 'frieren-journey-end', 'Elegant figure with soft color palette and calm pose', 'figure', 1190000::numeric, 1560000::numeric, 22),
            (9, 'Nendoroid Anya Forger School Uniform - Spy x Family', 'anya-school-uniform-sxf', 'Cute desk-top item and gift-friendly best seller', 'nendoroid', 520000::numeric, 760000::numeric, 48),
            (10, 'Nendoroid Loid Forger Casual Ver - Spy x Family', 'loid-casual-sxf', 'Matches with Anya for family bundle sets', 'nendoroid', 540000::numeric, 790000::numeric, 42),
            (11, 'Nendoroid Nezuko Kamado Box Ver - Demon Slayer', 'nezuko-box-ver-ds', 'Evergreen chibi figure from Demon Slayer', 'nendoroid', 510000::numeric, 740000::numeric, 44),
            (12, 'Figma Levi Ackerman Final Season - Attack on Titan', 'levi-final-season-aot', 'Articulated action figure for dynamic pose collectors', 'figma', 1020000::numeric, 1390000::numeric, 24),
            (13, 'Figma Yor Forger Thorn Princess - Spy x Family', 'yor-thorn-princess-sxf', 'Popular action figure with signature weapon set', 'figma', 990000::numeric, 1360000::numeric, 22),
            (14, 'Figma Asuka Shikinami Langley - Evangelion', 'asuka-shikinami-eva', 'Classic fan-favorite from Evangelion', 'figma', 980000::numeric, 1340000::numeric, 20),
            (15, 'RG RX-93 Nu Gundam 1/144', 'rg-nu-gundam-1144', 'Core Gunpla recommendation with strong market demand', 'model-kit', 760000::numeric, 1020000::numeric, 38),
            (16, 'RG MSN-04 Sazabi 1/144', 'rg-sazabi-1144', 'Premium real grade mecha kit for UC collectors', 'model-kit', 920000::numeric, 1210000::numeric, 34),
            (17, 'MG Freedom Gundam 2.0 1/100', 'mg-freedom-20', 'Reliable entry to premium master grade lineup', 'model-kit', 980000::numeric, 1290000::numeric, 30),
            (18, 'MGEX Strike Freedom Gundam 1/100', 'mgex-strike-freedom-1100', 'High-ticket premium model kit and display piece', 'model-kit', 2190000::numeric, 2860000::numeric, 16),
            (19, 'Jujutsu Kaisen Acrylic Stand Set Vol.1', 'jjk-acrylic-stand-vol1', 'Affordable cross-sell item for figure buyers', 'merchandise', 180000::numeric, 280000::numeric, 90),
            (20, 'One Piece Wanted Poster Premium Set', 'op-wanted-poster-premium', 'Wall decor add-on for One Piece fans', 'merchandise', 150000::numeric, 230000::numeric, 92),
            (21, 'Demon Slayer Metal Keychain Box Set', 'ds-metal-keychain-box', 'Impulse-buy accessory that pairs well with figures', 'merchandise', 140000::numeric, 210000::numeric, 95),
            (22, 'Display Base LED 15cm for Figure', 'display-base-led-15cm', 'Useful upgrade accessory for premium displays', 'merchandise', 120000::numeric, 185000::numeric, 120),
            (23, 'Plush Anya Forger 28cm - Spy x Family', 'anya-plush-28cm', 'Top gift item with broad appeal', 'plush', 240000::numeric, 360000::numeric, 58),
            (24, 'Plush Totoro Classic 35cm - Ghibli', 'totoro-plush-35cm', 'Classic plush with steady evergreen demand', 'plush', 260000::numeric, 390000::numeric, 50),
            (25, 'Plush Pochita 25cm - Chainsaw Man', 'pochita-plush-25cm', 'Cute mascot plush with strong fandom demand', 'plush', 220000::numeric, 340000::numeric, 54),
            (26, 'Figure Denji Chainsaw Form - Chainsaw Man', 'denji-chainsaw-form-csm', 'Action figure for modern shonen collectors', 'figure', 1180000::numeric, 1540000::numeric, 20),
            (27, 'Figure Power Blood Fiend - Chainsaw Man', 'power-blood-fiend-csm', 'Companion figure for Chainsaw Man shelves', 'figure', 1160000::numeric, 1510000::numeric, 18),
            (28, 'Figure Hoshino Ai Stage Ver - Oshi no Ko', 'hoshino-ai-stage-osk', 'Stage-themed idol figure with strong visual appeal', 'figure', 1240000::numeric, 1630000::numeric, 20),
            (29, 'Acrylic Stand Set - Oshi no Ko', 'oshi-no-ko-acrylic-stand', 'Small add-on item to lift basket value', 'merchandise', 160000::numeric, 250000::numeric, 80),
            (30, 'Figure Fern Staff Ver - Frieren', 'fern-staff-frieren', 'Secondary character figure for Frieren display sets', 'figure', 1100000::numeric, 1470000::numeric, 24)
    )
    INSERT INTO product (product_id, name, slug, description, category_id, is_active, created_at)
    SELECT gen_random_uuid(), s.name, s.slug, s.description, c.category_id, TRUE, NOW()
    FROM seed_catalog s
    JOIN category c ON c.slug = s.category_slug
    WHERE NOT EXISTS (
        SELECT 1 FROM product p WHERE p.slug = s.slug
    );

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant') THEN
        INSERT INTO product_variant (variant_id, product_id, version, sku, price, sale_price, is_active, created_at)
        SELECT
            gen_random_uuid(),
            p.product_id,
            'STANDARD',
            UPPER(REPLACE(p.slug, '-', '_')) || '_STD_2026',
            p_prices.sale_price,
            p_prices.sale_price,
            TRUE,
            NOW()
        FROM product p
        JOIN (
            VALUES
                ('gojo-infinity-void-jjk', 1690000::numeric),
                ('sukuna-throne-jjk', 1790000::numeric),
                ('yuji-black-flash-jjk', 1320000::numeric),
                ('tanjiro-hinokami-ds', 1450000::numeric),
                ('rengoku-flame-hashira-ds', 1620000::numeric),
                ('luffy-gear-5-op', 1920000::numeric),
                ('zoro-king-of-hell-op', 1780000::numeric),
                ('frieren-journey-end', 1560000::numeric),
                ('anya-school-uniform-sxf', 760000::numeric),
                ('loid-casual-sxf', 790000::numeric),
                ('nezuko-box-ver-ds', 740000::numeric),
                ('levi-final-season-aot', 1390000::numeric),
                ('yor-thorn-princess-sxf', 1360000::numeric),
                ('asuka-shikinami-eva', 1340000::numeric),
                ('rg-nu-gundam-1144', 1020000::numeric),
                ('rg-sazabi-1144', 1210000::numeric),
                ('mg-freedom-20', 1290000::numeric),
                ('mgex-strike-freedom-1100', 2860000::numeric),
                ('jjk-acrylic-stand-vol1', 280000::numeric),
                ('op-wanted-poster-premium', 230000::numeric),
                ('ds-metal-keychain-box', 210000::numeric),
                ('display-base-led-15cm', 185000::numeric),
                ('anya-plush-28cm', 360000::numeric),
                ('totoro-plush-35cm', 390000::numeric),
                ('pochita-plush-25cm', 340000::numeric),
                ('denji-chainsaw-form-csm', 1540000::numeric),
                ('power-blood-fiend-csm', 1510000::numeric),
                ('hoshino-ai-stage-osk', 1630000::numeric),
                ('oshi-no-ko-acrylic-stand', 250000::numeric),
                ('fern-staff-frieren', 1470000::numeric)
        ) AS p_prices(slug, sale_price) ON p.slug = p_prices.slug
        WHERE NOT EXISTS (
            SELECT 1
            FROM product_variant pv
            WHERE pv.product_id = p.product_id
              AND pv.deleted_at IS NULL
              AND pv.is_active = TRUE
        );

        UPDATE product_variant pv
        SET price = s.sale_price,
            sale_price = s.sale_price,
            is_active = TRUE,
            deleted_at = NULL
        FROM product p
        JOIN (
            VALUES
                ('gojo-infinity-void-jjk', 1690000::numeric),
                ('sukuna-throne-jjk', 1790000::numeric),
                ('yuji-black-flash-jjk', 1320000::numeric),
                ('tanjiro-hinokami-ds', 1450000::numeric),
                ('rengoku-flame-hashira-ds', 1620000::numeric),
                ('luffy-gear-5-op', 1920000::numeric),
                ('zoro-king-of-hell-op', 1780000::numeric),
                ('frieren-journey-end', 1560000::numeric),
                ('anya-school-uniform-sxf', 760000::numeric),
                ('loid-casual-sxf', 790000::numeric),
                ('nezuko-box-ver-ds', 740000::numeric),
                ('levi-final-season-aot', 1390000::numeric),
                ('yor-thorn-princess-sxf', 1360000::numeric),
                ('asuka-shikinami-eva', 1340000::numeric),
                ('rg-nu-gundam-1144', 1020000::numeric),
                ('rg-sazabi-1144', 1210000::numeric),
                ('mg-freedom-20', 1290000::numeric),
                ('mgex-strike-freedom-1100', 2860000::numeric),
                ('jjk-acrylic-stand-vol1', 280000::numeric),
                ('op-wanted-poster-premium', 230000::numeric),
                ('ds-metal-keychain-box', 210000::numeric),
                ('display-base-led-15cm', 185000::numeric),
                ('anya-plush-28cm', 360000::numeric),
                ('totoro-plush-35cm', 390000::numeric),
                ('pochita-plush-25cm', 340000::numeric),
                ('denji-chainsaw-form-csm', 1540000::numeric),
                ('power-blood-fiend-csm', 1510000::numeric),
                ('hoshino-ai-stage-osk', 1630000::numeric),
                ('oshi-no-ko-acrylic-stand', 250000::numeric),
                ('fern-staff-frieren', 1470000::numeric)
        ) AS s(slug, sale_price) ON s.slug = p.slug
        WHERE pv.product_id = p.product_id
          AND pv.deleted_at IS NULL;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'price') THEN
            UPDATE price pr
            SET import_price = s.import_price,
                sale_price = s.sale_price,
                created_at = COALESCE(pr.created_at, NOW())
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            JOIN (
                VALUES
                    ('gojo-infinity-void-jjk', 1280000::numeric, 1690000::numeric),
                    ('sukuna-throne-jjk', 1380000::numeric, 1790000::numeric),
                    ('yuji-black-flash-jjk', 980000::numeric, 1320000::numeric),
                    ('tanjiro-hinokami-ds', 1080000::numeric, 1450000::numeric),
                    ('rengoku-flame-hashira-ds', 1240000::numeric, 1620000::numeric),
                    ('luffy-gear-5-op', 1480000::numeric, 1920000::numeric),
                    ('zoro-king-of-hell-op', 1360000::numeric, 1780000::numeric),
                    ('frieren-journey-end', 1190000::numeric, 1560000::numeric),
                    ('anya-school-uniform-sxf', 520000::numeric, 760000::numeric),
                    ('loid-casual-sxf', 540000::numeric, 790000::numeric),
                    ('nezuko-box-ver-ds', 510000::numeric, 740000::numeric),
                    ('levi-final-season-aot', 1020000::numeric, 1390000::numeric),
                    ('yor-thorn-princess-sxf', 990000::numeric, 1360000::numeric),
                    ('asuka-shikinami-eva', 980000::numeric, 1340000::numeric),
                    ('rg-nu-gundam-1144', 760000::numeric, 1020000::numeric),
                    ('rg-sazabi-1144', 920000::numeric, 1210000::numeric),
                    ('mg-freedom-20', 980000::numeric, 1290000::numeric),
                    ('mgex-strike-freedom-1100', 2190000::numeric, 2860000::numeric),
                    ('jjk-acrylic-stand-vol1', 180000::numeric, 280000::numeric),
                    ('op-wanted-poster-premium', 150000::numeric, 230000::numeric),
                    ('ds-metal-keychain-box', 140000::numeric, 210000::numeric),
                    ('display-base-led-15cm', 120000::numeric, 185000::numeric),
                    ('anya-plush-28cm', 240000::numeric, 360000::numeric),
                    ('totoro-plush-35cm', 260000::numeric, 390000::numeric),
                    ('pochita-plush-25cm', 220000::numeric, 340000::numeric),
                    ('denji-chainsaw-form-csm', 1180000::numeric, 1540000::numeric),
                    ('power-blood-fiend-csm', 1160000::numeric, 1510000::numeric),
                    ('hoshino-ai-stage-osk', 1240000::numeric, 1630000::numeric),
                    ('oshi-no-ko-acrylic-stand', 160000::numeric, 250000::numeric),
                    ('fern-staff-frieren', 1100000::numeric, 1470000::numeric)
            ) AS s(slug, import_price, sale_price) ON s.slug = p.slug
            WHERE pr.variant_id = pv.variant_id;

            INSERT INTO price (price_id, variant_id, import_price, sale_price, created_at)
            SELECT gen_random_uuid(), pv.variant_id, s.import_price, s.sale_price, NOW()
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            JOIN (
                VALUES
                    ('gojo-infinity-void-jjk', 1280000::numeric, 1690000::numeric),
                    ('sukuna-throne-jjk', 1380000::numeric, 1790000::numeric),
                    ('yuji-black-flash-jjk', 980000::numeric, 1320000::numeric),
                    ('tanjiro-hinokami-ds', 1080000::numeric, 1450000::numeric),
                    ('rengoku-flame-hashira-ds', 1240000::numeric, 1620000::numeric),
                    ('luffy-gear-5-op', 1480000::numeric, 1920000::numeric),
                    ('zoro-king-of-hell-op', 1360000::numeric, 1780000::numeric),
                    ('frieren-journey-end', 1190000::numeric, 1560000::numeric),
                    ('anya-school-uniform-sxf', 520000::numeric, 760000::numeric),
                    ('loid-casual-sxf', 540000::numeric, 790000::numeric),
                    ('nezuko-box-ver-ds', 510000::numeric, 740000::numeric),
                    ('levi-final-season-aot', 1020000::numeric, 1390000::numeric),
                    ('yor-thorn-princess-sxf', 990000::numeric, 1360000::numeric),
                    ('asuka-shikinami-eva', 980000::numeric, 1340000::numeric),
                    ('rg-nu-gundam-1144', 760000::numeric, 1020000::numeric),
                    ('rg-sazabi-1144', 920000::numeric, 1210000::numeric),
                    ('mg-freedom-20', 980000::numeric, 1290000::numeric),
                    ('mgex-strike-freedom-1100', 2190000::numeric, 2860000::numeric),
                    ('jjk-acrylic-stand-vol1', 180000::numeric, 280000::numeric),
                    ('op-wanted-poster-premium', 150000::numeric, 230000::numeric),
                    ('ds-metal-keychain-box', 140000::numeric, 210000::numeric),
                    ('display-base-led-15cm', 120000::numeric, 185000::numeric),
                    ('anya-plush-28cm', 240000::numeric, 360000::numeric),
                    ('totoro-plush-35cm', 260000::numeric, 390000::numeric),
                    ('pochita-plush-25cm', 220000::numeric, 340000::numeric),
                    ('denji-chainsaw-form-csm', 1180000::numeric, 1540000::numeric),
                    ('power-blood-fiend-csm', 1160000::numeric, 1510000::numeric),
                    ('hoshino-ai-stage-osk', 1240000::numeric, 1630000::numeric),
                    ('oshi-no-ko-acrylic-stand', 160000::numeric, 250000::numeric),
                    ('fern-staff-frieren', 1100000::numeric, 1470000::numeric)
            ) AS s(slug, import_price, sale_price) ON s.slug = p.slug
            WHERE NOT EXISTS (
                SELECT 1 FROM price pr2 WHERE pr2.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
            UPDATE image_product
            SET url = '/images/placeholder.svg',
                is_main = TRUE,
                created_at = COALESCE(created_at, NOW())
            WHERE url IS NULL OR url = '' OR url LIKE '%/products/images/%';

            INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
            SELECT gen_random_uuid(), pv.variant_id, '/images/placeholder.svg', TRUE, NOW()
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            WHERE p.slug IN (
                'gojo-infinity-void-jjk','sukuna-throne-jjk','yuji-black-flash-jjk','tanjiro-hinokami-ds',
                'rengoku-flame-hashira-ds','luffy-gear-5-op','zoro-king-of-hell-op','frieren-journey-end',
                'anya-school-uniform-sxf','loid-casual-sxf','nezuko-box-ver-ds','levi-final-season-aot',
                'yor-thorn-princess-sxf','asuka-shikinami-eva','rg-nu-gundam-1144','rg-sazabi-1144',
                'mg-freedom-20','mgex-strike-freedom-1100','jjk-acrylic-stand-vol1','op-wanted-poster-premium',
                'ds-metal-keychain-box','display-base-led-15cm','anya-plush-28cm','totoro-plush-35cm',
                'pochita-plush-25cm','denji-chainsaw-form-csm','power-blood-fiend-csm','hoshino-ai-stage-osk',
                'oshi-no-ko-acrylic-stand','fern-staff-frieren'
            )
            AND NOT EXISTS (
                SELECT 1 FROM image_product ip WHERE ip.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse') THEN
            INSERT INTO warehouse (warehouse_id, name, location, created_at)
            SELECT gen_random_uuid(), 'Default Warehouse', 'HCM main stock', NOW()
            WHERE NOT EXISTS (SELECT 1 FROM warehouse WHERE LOWER(name) = 'default warehouse');
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inventory')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse')
        THEN
            WITH w AS (
                SELECT warehouse_id
                FROM warehouse
                WHERE LOWER(name) = 'default warehouse'
                ORDER BY created_at ASC NULLS LAST, warehouse_id ASC
                LIMIT 1
            )
            INSERT INTO inventory (warehouse_id, variant_id, quantity, reserved_quantity, updated_at)
            SELECT w.warehouse_id, pv.variant_id, s.stock_qty, 0, NOW()
            FROM (
                VALUES
                    ('gojo-infinity-void-jjk', 28),
                    ('sukuna-throne-jjk', 24),
                    ('yuji-black-flash-jjk', 36),
                    ('tanjiro-hinokami-ds', 32),
                    ('rengoku-flame-hashira-ds', 26),
                    ('luffy-gear-5-op', 30),
                    ('zoro-king-of-hell-op', 26),
                    ('frieren-journey-end', 22),
                    ('anya-school-uniform-sxf', 48),
                    ('loid-casual-sxf', 42),
                    ('nezuko-box-ver-ds', 44),
                    ('levi-final-season-aot', 24),
                    ('yor-thorn-princess-sxf', 22),
                    ('asuka-shikinami-eva', 20),
                    ('rg-nu-gundam-1144', 38),
                    ('rg-sazabi-1144', 34),
                    ('mg-freedom-20', 30),
                    ('mgex-strike-freedom-1100', 16),
                    ('jjk-acrylic-stand-vol1', 90),
                    ('op-wanted-poster-premium', 92),
                    ('ds-metal-keychain-box', 95),
                    ('display-base-led-15cm', 120),
                    ('anya-plush-28cm', 58),
                    ('totoro-plush-35cm', 50),
                    ('pochita-plush-25cm', 54),
                    ('denji-chainsaw-form-csm', 20),
                    ('power-blood-fiend-csm', 18),
                    ('hoshino-ai-stage-osk', 20),
                    ('oshi-no-ko-acrylic-stand', 80),
                    ('fern-staff-frieren', 24)
            ) AS s(slug, stock_qty)
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            CROSS JOIN w
            ON CONFLICT (warehouse_id, variant_id)
            DO UPDATE SET
                quantity = EXCLUDED.quantity,
                reserved_quantity = 0,
                updated_at = NOW();
        END IF;
    END IF;
END $$;

DO $$
DECLARE
    v_customer_role_id UUID;
    v_demo_user_id UUID;
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'users') THEN
        RETURN;
    END IF;

    SELECT role_id
    INTO v_customer_role_id
    FROM roles
    WHERE LOWER(role_name) = 'customer'
    LIMIT 1;

    IF v_customer_role_id IS NULL THEN
        RETURN;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM users u
        WHERE u.role_id = v_customer_role_id
    ) THEN
        INSERT INTO users (user_id, username, email, password, role_id, is_active, created_at, phone)
        VALUES (gen_random_uuid(), 'demo.customer', 'demo.customer@toytoishop.local', 'demo123456', v_customer_role_id, TRUE, NOW(), '0909009009');
    END IF;

    SELECT u.user_id
    INTO v_demo_user_id
    FROM users u
    WHERE u.role_id = v_customer_role_id
    ORDER BY u.created_at NULLS LAST, u.user_id
    LIMIT 1;

    IF v_demo_user_id IS NULL THEN
        RETURN;
    END IF;

    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'orders') THEN
        RETURN;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM orders WHERE note LIKE 'seed-realistic-fp-2026-%') THEN
        -- Insert seed orders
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
            v_demo_user_id,
            0,
            t.status,
            30000,
            '123 Anime Street, Ho Chi Minh City',
            '0909009009',
            t.shipping_name,
            NOW() - (t.idx || ' days')::interval,
            t.note_tag
        FROM (VALUES
                (1, 'COMPLETED', 'seed-realistic-fp-2026-01', 'Ngo Minh Anh'),
                (2, 'DELIVERED',  'seed-realistic-fp-2026-02', 'Tran Quynh Chi'),
                (3, 'SHIPPED',    'seed-realistic-fp-2026-03', 'Le Duc Huy'),
                (4, 'PAID',       'seed-realistic-fp-2026-04', 'Pham Bao Ngoc'),
                (5, 'COMPLETED',  'seed-realistic-fp-2026-05', 'Nguyen Minh Khoa'),
                (6, 'DELIVERED',  'seed-realistic-fp-2026-06', 'Vo Thuy Linh'),
                (7, 'SHIPPED',    'seed-realistic-fp-2026-07', 'Doan Gia Bao'),
                (8, 'COMPLETED',  'seed-realistic-fp-2026-08', 'Bui Thanh Tung'),
                (9, 'DELIVERED',  'seed-realistic-fp-2026-09', 'Hoang Kim Ngan'),
                (10,'PAID',       'seed-realistic-fp-2026-10', 'Pham Quoc Viet'),
                (11,'COMPLETED',  'seed-realistic-fp-2026-11', 'Nguyen Hoang Y'),
                (12,'DELIVERED',  'seed-realistic-fp-2026-12', 'Tran Gia Han')
        ) AS t(idx, status, note_tag, shipping_name);

        -- Insert order details from seed catalog
        INSERT INTO order_detail (order_id, variant_id, unit_price, quantity)
        SELECT
            o.order_id,
            pv.variant_id,
            COALESCE(pr.sale_price, pv.sale_price, pv.price, 0),
            it.qty
        FROM (VALUES
                ('seed-realistic-fp-2026-01', 'gojo-infinity-void-jjk', 1),
                ('seed-realistic-fp-2026-01', 'sukuna-throne-jjk', 1),
                ('seed-realistic-fp-2026-01', 'jjk-acrylic-stand-vol1', 2),
                ('seed-realistic-fp-2026-02', 'gojo-infinity-void-jjk', 1),
                ('seed-realistic-fp-2026-02', 'yuji-black-flash-jjk', 2),
                ('seed-realistic-fp-2026-02', 'jjk-acrylic-stand-vol1', 1),
                ('seed-realistic-fp-2026-03', 'tanjiro-hinokami-ds', 1),
                ('seed-realistic-fp-2026-03', 'rengoku-flame-hashira-ds', 1),
                ('seed-realistic-fp-2026-03', 'ds-metal-keychain-box', 2),
                ('seed-realistic-fp-2026-04', 'tanjiro-hinokami-ds', 1),
                ('seed-realistic-fp-2026-04', 'nezuko-box-ver-ds', 1),
                ('seed-realistic-fp-2026-04', 'display-base-led-15cm', 1),
                ('seed-realistic-fp-2026-05', 'luffy-gear-5-op', 1),
                ('seed-realistic-fp-2026-05', 'zoro-king-of-hell-op', 1),
                ('seed-realistic-fp-2026-05', 'op-wanted-poster-premium', 2),
                ('seed-realistic-fp-2026-06', 'luffy-gear-5-op', 1),
                ('seed-realistic-fp-2026-06', 'zoro-king-of-hell-op', 1),
                ('seed-realistic-fp-2026-06', 'display-base-led-15cm', 1),
                ('seed-realistic-fp-2026-07', 'anya-school-uniform-sxf', 1),
                ('seed-realistic-fp-2026-07', 'loid-casual-sxf', 1),
                ('seed-realistic-fp-2026-07', 'anya-plush-28cm', 2),
                ('seed-realistic-fp-2026-08', 'anya-school-uniform-sxf', 1),
                ('seed-realistic-fp-2026-08', 'loid-casual-sxf', 1),
                ('seed-realistic-fp-2026-08', 'oshi-no-ko-acrylic-stand', 1),
                ('seed-realistic-fp-2026-09', 'rg-nu-gundam-1144', 1),
                ('seed-realistic-fp-2026-09', 'rg-sazabi-1144', 1),
                ('seed-realistic-fp-2026-09', 'display-base-led-15cm', 2),
                ('seed-realistic-fp-2026-10', 'mg-freedom-20', 1),
                ('seed-realistic-fp-2026-10', 'mgex-strike-freedom-1100', 1),
                ('seed-realistic-fp-2026-10', 'display-base-led-15cm', 1),
                ('seed-realistic-fp-2026-11', 'frieren-journey-end', 1),
                ('seed-realistic-fp-2026-11', 'fern-staff-frieren', 1),
                ('seed-realistic-fp-2026-11', 'totoro-plush-35cm', 1),
                ('seed-realistic-fp-2026-12', 'denji-chainsaw-form-csm', 1),
                ('seed-realistic-fp-2026-12', 'power-blood-fiend-csm', 1),
                ('seed-realistic-fp-2026-12', 'pochita-plush-25cm', 2)
        ) AS it(note_tag, slug, qty)
        JOIN orders o ON o.note = it.note_tag
        JOIN product p ON p.slug = it.slug
        JOIN product_variant pv ON pv.product_id = p.product_id
        LEFT JOIN LATERAL (
            SELECT price.sale_price
            FROM price
            WHERE price.variant_id = pv.variant_id
            ORDER BY price.created_at DESC NULLS LAST, price.price_id DESC
            LIMIT 1
        ) pr ON TRUE
        WHERE NOT EXISTS (
            SELECT 1
            FROM order_detail od
            WHERE od.order_id = o.order_id
              AND od.variant_id = pv.variant_id
        );

        UPDATE orders o
        SET total_amount = COALESCE((
            SELECT SUM(od.unit_price * od.quantity)
            FROM order_detail od
            WHERE od.order_id = o.order_id
        ), 0) + COALESCE(o.shipping_fee, 0)
        WHERE o.note LIKE 'seed-realistic-fp-2026-%';
    END IF;
END $$;
