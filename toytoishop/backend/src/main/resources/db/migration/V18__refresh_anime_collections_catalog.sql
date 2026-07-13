-- Refresh product catalog for anime collections page.
-- 1) Cleanup placeholder product names.
-- 2) Seed market-relevant anime products grouped by related collections.
-- 3) Ensure all seeded products are sellable (variant + price + inventory + image).

DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'category') THEN
        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Figure', 'figure', 'Scale figure and prize figure from trending anime series', TRUE, 1, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figure');

        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Nendoroid', 'nendoroid', 'Chibi line for collectors who prefer poseable cute figures', TRUE, 2, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'nendoroid');

        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Figma', 'figma', 'Action figure line with articulation for dynamic display', TRUE, 3, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figma');

        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Model Kit', 'model-kit', 'Gunpla and mecha model kits with strong fandom demand', TRUE, 4, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'model-kit');

        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Merchandise', 'merchandise', 'Anime lifestyle goods and display accessories', TRUE, 5, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'merchandise');

        INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
        SELECT gen_random_uuid(), 'Plush Toy', 'plush', 'Character mascot plush from top anime licenses', TRUE, 6, NOW()
        WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'plush');
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product') THEN
        WITH placeholder_products AS (
            SELECT p.product_id
            FROM product p
            WHERE p.deleted_at IS NULL
              AND (
                LOWER(p.name) LIKE 'mo hinh anime cao cap phien ban %'
                OR LOWER(p.name) LIKE '%anime%phien ban %'
                OR LOWER(p.name) LIKE '%anime%phi%c b%n %'
              )
        )
        UPDATE product p
        SET is_active = FALSE,
            deleted_at = COALESCE(p.deleted_at, NOW())
        WHERE p.product_id IN (SELECT product_id FROM placeholder_products);

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant') THEN
            UPDATE product_variant pv
            SET is_active = FALSE,
                deleted_at = COALESCE(pv.deleted_at, NOW())
            WHERE pv.product_id IN (
                SELECT p.product_id
                FROM product p
                WHERE p.deleted_at IS NOT NULL
                  AND (
                    LOWER(p.name) LIKE 'mo hinh anime cao cap phien ban %'
                    OR LOWER(p.name) LIKE '%anime%phien ban %'
                    OR LOWER(p.name) LIKE '%anime%phi%c b%n %'
                  )
            );
        END IF;
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product')
       AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'category')
    THEN
        WITH seed_catalog(name, slug, description, category_slug, import_price, sale_price, stock_qty, image_url) AS (
            VALUES
                ('Figure Satoru Gojo 1/7 Scale - Jujutsu Kaisen', 'figure-satoru-gojo-jujutsu-kaisen', 'High demand character from Jujutsu Kaisen with battle pose display', 'figure', 1150000::numeric, 1490000::numeric, 30, '/images/placeholder.svg'),
                ('Figure Ryomen Sukuna King of Curses - Jujutsu Kaisen', 'figure-ryomen-sukuna-jujutsu-kaisen', 'Companion piece with Gojo for dual-character display set', 'figure', 1220000::numeric, 1590000::numeric, 28, '/images/placeholder.svg'),
                ('Figure Tanjiro Kamado Hinokami - Demon Slayer', 'figure-tanjiro-kamado-demon-slayer', 'Core Demon Slayer protagonist figure with fire effect base', 'figure', 980000::numeric, 1290000::numeric, 36, '/images/placeholder.svg'),
                ('Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'figure-kyojuro-rengoku-demon-slayer', 'Popular Hashira release that pairs strongly with Tanjiro figures', 'figure', 1080000::numeric, 1390000::numeric, 32, '/images/placeholder.svg'),
                ('Figure Monkey D. Luffy Gear 5 - One Piece', 'figure-luffy-gear-5-one-piece', 'Best-selling modern One Piece form with cloud effect sculpt', 'figure', 1280000::numeric, 1690000::numeric, 34, '/images/placeholder.svg'),
                ('Figure Roronoa Zoro King of Hell - One Piece', 'figure-zoro-king-of-hell-one-piece', 'Highly related bundle candidate with Luffy Gear 5 and sword display', 'figure', 1180000::numeric, 1550000::numeric, 30, '/images/placeholder.svg'),
                ('Nendoroid Anya Forger - Spy x Family', 'nendoroid-anya-forger-spy-family', 'Top cute segment item and gift-friendly anime product', 'nendoroid', 520000::numeric, 720000::numeric, 45, '/images/placeholder.svg'),
                ('Nendoroid Loid Forger - Spy x Family', 'nendoroid-loid-forger-spy-family', 'Pairs naturally with Anya for family collection bundles', 'nendoroid', 540000::numeric, 740000::numeric, 40, '/images/placeholder.svg'),
                ('Nendoroid Nezuko Kamado - Demon Slayer', 'nendoroid-nezuko-kamado-demon-slayer', 'Evergreen chibi item in Demon Slayer lineups', 'nendoroid', 500000::numeric, 690000::numeric, 42, '/images/placeholder.svg'),
                ('Figma Yuji Itadori - Jujutsu Kaisen', 'figma-yuji-itadori-jujutsu-kaisen', 'Action poseable figure for battle scene collectors', 'figma', 980000::numeric, 1320000::numeric, 26, '/images/placeholder.svg'),
                ('Figma Levi Ackerman - Attack on Titan', 'figma-levi-ackerman-attack-on-titan', 'Consistent high-conversion SKU in premium action segment', 'figma', 1020000::numeric, 1360000::numeric, 24, '/images/placeholder.svg'),
                ('RG RX-93 Nu Gundam', 'rg-rx-93-nu-gundam', 'Core Gunpla recommendation in real grade lineup', 'model-kit', 780000::numeric, 990000::numeric, 38, '/images/placeholder.svg'),
                ('MGEX Strike Freedom Gundam', 'mgex-strike-freedom-gundam', 'High-ticket mecha item with strong collector demand', 'model-kit', 2150000::numeric, 2790000::numeric, 18, '/images/placeholder.svg'),
                ('One Piece Wanted Poster Set 12pcs', 'one-piece-wanted-poster-set-12pcs', 'Affordable add-on item for One Piece themed baskets', 'merchandise', 140000::numeric, 220000::numeric, 70, '/images/placeholder.svg'),
                ('Jujutsu Kaisen Acrylic Stand Set 5pcs', 'jujutsu-kaisen-acrylic-stand-set-5pcs', 'Cross-sell accessory for JJK figure buyers', 'merchandise', 170000::numeric, 260000::numeric, 64, '/images/placeholder.svg'),
                ('Spy x Family Plush Anya 28cm', 'spy-family-plush-anya-28cm', 'Plush segment bestseller with broad age appeal', 'plush', 240000::numeric, 360000::numeric, 48, '/images/placeholder.svg')
        ),
        matched_category AS (
            SELECT c.category_id, c.slug
            FROM category c
            WHERE c.slug IN ('figure', 'nendoroid', 'figma', 'model-kit', 'merchandise', 'plush')
        )
        UPDATE product p
        SET name = s.name,
            slug = s.slug,
            description = s.description,
            category_id = mc.category_id,
            is_active = TRUE,
            deleted_at = NULL
        FROM seed_catalog s
        JOIN matched_category mc ON mc.slug = s.category_slug
        WHERE p.slug = s.slug;

        WITH seed_catalog(name, slug, description, category_slug, import_price, sale_price, stock_qty, image_url) AS (
            VALUES
                ('Figure Satoru Gojo 1/7 Scale - Jujutsu Kaisen', 'figure-satoru-gojo-jujutsu-kaisen', 'High demand character from Jujutsu Kaisen with battle pose display', 'figure', 1150000::numeric, 1490000::numeric, 30, '/images/placeholder.svg'),
                ('Figure Ryomen Sukuna King of Curses - Jujutsu Kaisen', 'figure-ryomen-sukuna-jujutsu-kaisen', 'Companion piece with Gojo for dual-character display set', 'figure', 1220000::numeric, 1590000::numeric, 28, '/images/placeholder.svg'),
                ('Figure Tanjiro Kamado Hinokami - Demon Slayer', 'figure-tanjiro-kamado-demon-slayer', 'Core Demon Slayer protagonist figure with fire effect base', 'figure', 980000::numeric, 1290000::numeric, 36, '/images/placeholder.svg'),
                ('Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'figure-kyojuro-rengoku-demon-slayer', 'Popular Hashira release that pairs strongly with Tanjiro figures', 'figure', 1080000::numeric, 1390000::numeric, 32, '/images/placeholder.svg'),
                ('Figure Monkey D. Luffy Gear 5 - One Piece', 'figure-luffy-gear-5-one-piece', 'Best-selling modern One Piece form with cloud effect sculpt', 'figure', 1280000::numeric, 1690000::numeric, 34, '/images/placeholder.svg'),
                ('Figure Roronoa Zoro King of Hell - One Piece', 'figure-zoro-king-of-hell-one-piece', 'Highly related bundle candidate with Luffy Gear 5 and sword display', 'figure', 1180000::numeric, 1550000::numeric, 30, '/images/placeholder.svg'),
                ('Nendoroid Anya Forger - Spy x Family', 'nendoroid-anya-forger-spy-family', 'Top cute segment item and gift-friendly anime product', 'nendoroid', 520000::numeric, 720000::numeric, 45, '/images/placeholder.svg'),
                ('Nendoroid Loid Forger - Spy x Family', 'nendoroid-loid-forger-spy-family', 'Pairs naturally with Anya for family collection bundles', 'nendoroid', 540000::numeric, 740000::numeric, 40, '/images/placeholder.svg'),
                ('Nendoroid Nezuko Kamado - Demon Slayer', 'nendoroid-nezuko-kamado-demon-slayer', 'Evergreen chibi item in Demon Slayer lineups', 'nendoroid', 500000::numeric, 690000::numeric, 42, '/images/placeholder.svg'),
                ('Figma Yuji Itadori - Jujutsu Kaisen', 'figma-yuji-itadori-jujutsu-kaisen', 'Action poseable figure for battle scene collectors', 'figma', 980000::numeric, 1320000::numeric, 26, '/images/placeholder.svg'),
                ('Figma Levi Ackerman - Attack on Titan', 'figma-levi-ackerman-attack-on-titan', 'Consistent high-conversion SKU in premium action segment', 'figma', 1020000::numeric, 1360000::numeric, 24, '/images/placeholder.svg'),
                ('RG RX-93 Nu Gundam', 'rg-rx-93-nu-gundam', 'Core Gunpla recommendation in real grade lineup', 'model-kit', 780000::numeric, 990000::numeric, 38, '/images/placeholder.svg'),
                ('MGEX Strike Freedom Gundam', 'mgex-strike-freedom-gundam', 'High-ticket mecha item with strong collector demand', 'model-kit', 2150000::numeric, 2790000::numeric, 18, '/images/placeholder.svg'),
                ('One Piece Wanted Poster Set 12pcs', 'one-piece-wanted-poster-set-12pcs', 'Affordable add-on item for One Piece themed baskets', 'merchandise', 140000::numeric, 220000::numeric, 70, '/images/placeholder.svg'),
                ('Jujutsu Kaisen Acrylic Stand Set 5pcs', 'jujutsu-kaisen-acrylic-stand-set-5pcs', 'Cross-sell accessory for JJK figure buyers', 'merchandise', 170000::numeric, 260000::numeric, 64, '/images/placeholder.svg'),
                ('Spy x Family Plush Anya 28cm', 'spy-family-plush-anya-28cm', 'Plush segment bestseller with broad age appeal', 'plush', 240000::numeric, 360000::numeric, 48, '/images/placeholder.svg')
        )
        INSERT INTO product (product_id, name, slug, description, category_id, is_active, created_at)
        SELECT
            gen_random_uuid(),
            s.name,
            s.slug,
            s.description,
            c.category_id,
            TRUE,
            NOW()
        FROM seed_catalog s
        JOIN category c ON c.slug = s.category_slug
        WHERE NOT EXISTS (
            SELECT 1 FROM product p WHERE p.slug = s.slug
        );

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant') THEN
            WITH seed_catalog(name, slug, description, category_slug, import_price, sale_price, stock_qty, image_url) AS (
                VALUES
                    ('Figure Satoru Gojo 1/7 Scale - Jujutsu Kaisen', 'figure-satoru-gojo-jujutsu-kaisen', 'x', 'figure', 1150000::numeric, 1490000::numeric, 30, '/images/placeholder.svg'),
                    ('Figure Ryomen Sukuna King of Curses - Jujutsu Kaisen', 'figure-ryomen-sukuna-jujutsu-kaisen', 'x', 'figure', 1220000::numeric, 1590000::numeric, 28, '/images/placeholder.svg'),
                    ('Figure Tanjiro Kamado Hinokami - Demon Slayer', 'figure-tanjiro-kamado-demon-slayer', 'x', 'figure', 980000::numeric, 1290000::numeric, 36, '/images/placeholder.svg'),
                    ('Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'figure-kyojuro-rengoku-demon-slayer', 'x', 'figure', 1080000::numeric, 1390000::numeric, 32, '/images/placeholder.svg'),
                    ('Figure Monkey D. Luffy Gear 5 - One Piece', 'figure-luffy-gear-5-one-piece', 'x', 'figure', 1280000::numeric, 1690000::numeric, 34, '/images/placeholder.svg'),
                    ('Figure Roronoa Zoro King of Hell - One Piece', 'figure-zoro-king-of-hell-one-piece', 'x', 'figure', 1180000::numeric, 1550000::numeric, 30, '/images/placeholder.svg'),
                    ('Nendoroid Anya Forger - Spy x Family', 'nendoroid-anya-forger-spy-family', 'x', 'nendoroid', 520000::numeric, 720000::numeric, 45, '/images/placeholder.svg'),
                    ('Nendoroid Loid Forger - Spy x Family', 'nendoroid-loid-forger-spy-family', 'x', 'nendoroid', 540000::numeric, 740000::numeric, 40, '/images/placeholder.svg'),
                    ('Nendoroid Nezuko Kamado - Demon Slayer', 'nendoroid-nezuko-kamado-demon-slayer', 'x', 'nendoroid', 500000::numeric, 690000::numeric, 42, '/images/placeholder.svg'),
                    ('Figma Yuji Itadori - Jujutsu Kaisen', 'figma-yuji-itadori-jujutsu-kaisen', 'x', 'figma', 980000::numeric, 1320000::numeric, 26, '/images/placeholder.svg'),
                    ('Figma Levi Ackerman - Attack on Titan', 'figma-levi-ackerman-attack-on-titan', 'x', 'figma', 1020000::numeric, 1360000::numeric, 24, '/images/placeholder.svg'),
                    ('RG RX-93 Nu Gundam', 'rg-rx-93-nu-gundam', 'x', 'model-kit', 780000::numeric, 990000::numeric, 38, '/images/placeholder.svg'),
                    ('MGEX Strike Freedom Gundam', 'mgex-strike-freedom-gundam', 'x', 'model-kit', 2150000::numeric, 2790000::numeric, 18, '/images/placeholder.svg'),
                    ('One Piece Wanted Poster Set 12pcs', 'one-piece-wanted-poster-set-12pcs', 'x', 'merchandise', 140000::numeric, 220000::numeric, 70, '/images/placeholder.svg'),
                    ('Jujutsu Kaisen Acrylic Stand Set 5pcs', 'jujutsu-kaisen-acrylic-stand-set-5pcs', 'x', 'merchandise', 170000::numeric, 260000::numeric, 64, '/images/placeholder.svg'),
                    ('Spy x Family Plush Anya 28cm', 'spy-family-plush-anya-28cm', 'x', 'plush', 240000::numeric, 360000::numeric, 48, '/images/placeholder.svg')
            )
            INSERT INTO product_variant (variant_id, product_id, version, sku, price, sale_price, is_active, created_at)
            SELECT
                gen_random_uuid(),
                p.product_id,
                'STANDARD',
                UPPER(REPLACE(s.slug, '-', '_')) || '_STD',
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
            );

            UPDATE product_variant pv
            SET is_active = TRUE,
                deleted_at = NULL
            FROM product p
            WHERE pv.product_id = p.product_id
              AND p.slug IN (
                'figure-satoru-gojo-jujutsu-kaisen',
                'figure-ryomen-sukuna-jujutsu-kaisen',
                'figure-tanjiro-kamado-demon-slayer',
                'figure-kyojuro-rengoku-demon-slayer',
                'figure-luffy-gear-5-one-piece',
                'figure-zoro-king-of-hell-one-piece',
                'nendoroid-anya-forger-spy-family',
                'nendoroid-loid-forger-spy-family',
                'nendoroid-nezuko-kamado-demon-slayer',
                'figma-yuji-itadori-jujutsu-kaisen',
                'figma-levi-ackerman-attack-on-titan',
                'rg-rx-93-nu-gundam',
                'mgex-strike-freedom-gundam',
                'one-piece-wanted-poster-set-12pcs',
                'jujutsu-kaisen-acrylic-stand-set-5pcs',
                'spy-family-plush-anya-28cm'
              );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'price')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant')
        THEN
            WITH seed_catalog(name, slug, description, category_slug, import_price, sale_price, stock_qty, image_url) AS (
                VALUES
                    ('Figure Satoru Gojo 1/7 Scale - Jujutsu Kaisen', 'figure-satoru-gojo-jujutsu-kaisen', 'x', 'figure', 1150000::numeric, 1490000::numeric, 30, '/images/placeholder.svg'),
                    ('Figure Ryomen Sukuna King of Curses - Jujutsu Kaisen', 'figure-ryomen-sukuna-jujutsu-kaisen', 'x', 'figure', 1220000::numeric, 1590000::numeric, 28, '/images/placeholder.svg'),
                    ('Figure Tanjiro Kamado Hinokami - Demon Slayer', 'figure-tanjiro-kamado-demon-slayer', 'x', 'figure', 980000::numeric, 1290000::numeric, 36, '/images/placeholder.svg'),
                    ('Figure Kyojuro Rengoku Flame Hashira - Demon Slayer', 'figure-kyojuro-rengoku-demon-slayer', 'x', 'figure', 1080000::numeric, 1390000::numeric, 32, '/images/placeholder.svg'),
                    ('Figure Monkey D. Luffy Gear 5 - One Piece', 'figure-luffy-gear-5-one-piece', 'x', 'figure', 1280000::numeric, 1690000::numeric, 34, '/images/placeholder.svg'),
                    ('Figure Roronoa Zoro King of Hell - One Piece', 'figure-zoro-king-of-hell-one-piece', 'x', 'figure', 1180000::numeric, 1550000::numeric, 30, '/images/placeholder.svg'),
                    ('Nendoroid Anya Forger - Spy x Family', 'nendoroid-anya-forger-spy-family', 'x', 'nendoroid', 520000::numeric, 720000::numeric, 45, '/images/placeholder.svg'),
                    ('Nendoroid Loid Forger - Spy x Family', 'nendoroid-loid-forger-spy-family', 'x', 'nendoroid', 540000::numeric, 740000::numeric, 40, '/images/placeholder.svg'),
                    ('Nendoroid Nezuko Kamado - Demon Slayer', 'nendoroid-nezuko-kamado-demon-slayer', 'x', 'nendoroid', 500000::numeric, 690000::numeric, 42, '/images/placeholder.svg'),
                    ('Figma Yuji Itadori - Jujutsu Kaisen', 'figma-yuji-itadori-jujutsu-kaisen', 'x', 'figma', 980000::numeric, 1320000::numeric, 26, '/images/placeholder.svg'),
                    ('Figma Levi Ackerman - Attack on Titan', 'figma-levi-ackerman-attack-on-titan', 'x', 'figma', 1020000::numeric, 1360000::numeric, 24, '/images/placeholder.svg'),
                    ('RG RX-93 Nu Gundam', 'rg-rx-93-nu-gundam', 'x', 'model-kit', 780000::numeric, 990000::numeric, 38, '/images/placeholder.svg'),
                    ('MGEX Strike Freedom Gundam', 'mgex-strike-freedom-gundam', 'x', 'model-kit', 2150000::numeric, 2790000::numeric, 18, '/images/placeholder.svg'),
                    ('One Piece Wanted Poster Set 12pcs', 'one-piece-wanted-poster-set-12pcs', 'x', 'merchandise', 140000::numeric, 220000::numeric, 70, '/images/placeholder.svg'),
                    ('Jujutsu Kaisen Acrylic Stand Set 5pcs', 'jujutsu-kaisen-acrylic-stand-set-5pcs', 'x', 'merchandise', 170000::numeric, 260000::numeric, 64, '/images/placeholder.svg'),
                    ('Spy x Family Plush Anya 28cm', 'spy-family-plush-anya-28cm', 'x', 'plush', 240000::numeric, 360000::numeric, 48, '/images/placeholder.svg')
            )
            INSERT INTO price (price_id, variant_id, import_price, sale_price, created_at)
            SELECT
                gen_random_uuid(),
                pv.variant_id,
                s.import_price,
                s.sale_price,
                NOW()
            FROM seed_catalog s
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            WHERE NOT EXISTS (
                SELECT 1 FROM price pr WHERE pr.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant')
        THEN
            WITH seed_catalog(slug, image_url) AS (
                VALUES
                    ('figure-satoru-gojo-jujutsu-kaisen', '/images/placeholder.svg'),
                    ('figure-ryomen-sukuna-jujutsu-kaisen', '/images/placeholder.svg'),
                    ('figure-tanjiro-kamado-demon-slayer', '/images/placeholder.svg'),
                    ('figure-kyojuro-rengoku-demon-slayer', '/images/placeholder.svg'),
                    ('figure-luffy-gear-5-one-piece', '/images/placeholder.svg'),
                    ('figure-zoro-king-of-hell-one-piece', '/images/placeholder.svg'),
                    ('nendoroid-anya-forger-spy-family', '/images/placeholder.svg'),
                    ('nendoroid-loid-forger-spy-family', '/images/placeholder.svg'),
                    ('nendoroid-nezuko-kamado-demon-slayer', '/images/placeholder.svg'),
                    ('figma-yuji-itadori-jujutsu-kaisen', '/images/placeholder.svg'),
                    ('figma-levi-ackerman-attack-on-titan', '/images/placeholder.svg'),
                    ('rg-rx-93-nu-gundam', '/images/placeholder.svg'),
                    ('mgex-strike-freedom-gundam', '/images/placeholder.svg'),
                    ('one-piece-wanted-poster-set-12pcs', '/images/placeholder.svg'),
                    ('jujutsu-kaisen-acrylic-stand-set-5pcs', '/images/placeholder.svg'),
                    ('spy-family-plush-anya-28cm', '/images/placeholder.svg')
            )
            INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
            SELECT
                gen_random_uuid(),
                pv.variant_id,
                s.image_url,
                TRUE,
                NOW()
            FROM seed_catalog s
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            WHERE NOT EXISTS (
                SELECT 1 FROM image_product ip WHERE ip.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse') THEN
            INSERT INTO warehouse (warehouse_id, name, location, created_at)
            SELECT gen_random_uuid(), 'Default Warehouse', 'HCM central stock', NOW()
            WHERE NOT EXISTS (
                SELECT 1 FROM warehouse WHERE LOWER(name) = 'default warehouse'
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inventory')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant')
        THEN
            WITH seed_catalog(slug, stock_qty) AS (
                VALUES
                    ('figure-satoru-gojo-jujutsu-kaisen', 30),
                    ('figure-ryomen-sukuna-jujutsu-kaisen', 28),
                    ('figure-tanjiro-kamado-demon-slayer', 36),
                    ('figure-kyojuro-rengoku-demon-slayer', 32),
                    ('figure-luffy-gear-5-one-piece', 34),
                    ('figure-zoro-king-of-hell-one-piece', 30),
                    ('nendoroid-anya-forger-spy-family', 45),
                    ('nendoroid-loid-forger-spy-family', 40),
                    ('nendoroid-nezuko-kamado-demon-slayer', 42),
                    ('figma-yuji-itadori-jujutsu-kaisen', 26),
                    ('figma-levi-ackerman-attack-on-titan', 24),
                    ('rg-rx-93-nu-gundam', 38),
                    ('mgex-strike-freedom-gundam', 18),
                    ('one-piece-wanted-poster-set-12pcs', 70),
                    ('jujutsu-kaisen-acrylic-stand-set-5pcs', 64),
                    ('spy-family-plush-anya-28cm', 48)
            ),
            w AS (
                SELECT warehouse_id
                FROM warehouse
                WHERE LOWER(name) = 'default warehouse'
                ORDER BY created_at ASC NULLS LAST, warehouse_id ASC
                LIMIT 1
            )
            INSERT INTO inventory (warehouse_id, variant_id, quantity, reserved_quantity, updated_at)
            SELECT
                w.warehouse_id,
                pv.variant_id,
                s.stock_qty,
                0,
                NOW()
            FROM seed_catalog s
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            CROSS JOIN w
            ON CONFLICT (warehouse_id, variant_id)
            DO UPDATE SET
                quantity = GREATEST(inventory.quantity, EXCLUDED.quantity),
                updated_at = NOW();
        END IF;
    END IF;
END $$;