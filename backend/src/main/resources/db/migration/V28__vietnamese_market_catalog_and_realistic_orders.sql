-- V28: Vietnamese market catalog refresh + realistic order baskets for FP-Growth.
-- This migration is intentionally additive:
-- - It updates existing catalog rows when slugs already exist.
-- - It inserts missing rows for new market-relevant series.
-- - It deactivates obvious placeholder products such as Anime Figure #..., Premium Figure ...
-- - It seeds realistic completed orders so FP-Growth can learn stable basket patterns.

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'category') THEN
        RETURN;
    END IF;

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Mô hình nhân vật', 'figure', 'Mô hình trưng bày từ anime, manga và game', TRUE, 1, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figure');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Nendoroid chibi', 'nendoroid', 'Dòng chibi nhỏ gọn, hợp quà tặng và trang trí bàn', TRUE, 2, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'nendoroid');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Figma khớp động', 'figma', 'Mô hình có khớp, tạo dáng linh hoạt', TRUE, 3, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'figma');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Mô hình lắp ráp', 'model-kit', 'Gunpla và mecha kit cho dân sưu tầm', TRUE, 4, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'model-kit');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Phụ kiện anime', 'merchandise', 'Poster, standee, đế trưng bày và đồ sưu tầm', TRUE, 5, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'merchandise');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Gấu bông', 'plush', 'Gấu bông nhân vật dễ bán, dễ tặng', TRUE, 6, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'plush');

    INSERT INTO category (category_id, name, slug, description, is_active, display_order, created_at)
    SELECT gen_random_uuid(), 'Manga truyện tranh', 'manga', 'Truyện manga tiếng Việt, phù hợp mua kèm figure và merchandise', TRUE, 7, NOW()
    WHERE NOT EXISTS (SELECT 1 FROM category WHERE slug = 'manga');
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product') THEN
        RETURN;
    END IF;

    -- Disable obvious placeholder products if they still exist.
    UPDATE product
    SET is_active = FALSE,
        deleted_at = COALESCE(deleted_at, NOW())
    WHERE deleted_at IS NULL
      AND (
            lower(coalesce(name, '')) LIKE 'anime figure %'
         OR lower(coalesce(name, '')) LIKE 'premium figure %'
         OR lower(coalesce(name, '')) LIKE 'mo hinh anime cao cap phien ban %'
      );

    UPDATE product_variant
    SET is_active = FALSE,
        deleted_at = COALESCE(deleted_at, NOW())
    WHERE deleted_at IS NULL
      AND product_id IN (
            SELECT product_id
            FROM product
            WHERE deleted_at IS NOT NULL
      );

    -- Update any already-seeded rows from the previous catalog to Vietnamese names.
    UPDATE product p
    SET name = r.name,
        description = r.description,
        category_id = c.category_id,
        is_active = TRUE,
        deleted_at = NULL
    FROM (
        VALUES
            ('gojo-infinity-void-jjk', 'Mô hình Satoru Gojo Bản Giải Hạn - Jujutsu Kaisen', 'Figure cao cấp của Gojo, hiệu ứng trưng bày mạnh và rất dễ bán theo combo.', 'figure', 1280000::numeric, 1690000::numeric, '/images/products/jujutsu-kaisen-logo.png'),
            ('sukuna-throne-jjk', 'Mô hình Ryomen Sukuna Ngai Vương - Jujutsu Kaisen', 'Sukuna tạo dáng ngai vương, hợp trưng chung với Gojo và Yuji.', 'figure', 1380000::numeric, 1790000::numeric, '/images/products/jujutsu-kaisen-logo.png'),
            ('yuji-black-flash-jjk', 'Mô hình Yuji Itadori Black Flash - Jujutsu Kaisen', 'Mô hình Yuji trong tư thế Black Flash, hợp tệp khách thích cảnh chiến đấu.', 'figure', 980000::numeric, 1320000::numeric, '/images/products/jujutsu-kaisen-logo.png'),
            ('tanjiro-hinokami-ds', 'Mô hình Tanjiro Kamado Hơi Thở Mặt Trời - Thanh Gươm Diệt Quỷ', 'Tanjiro với hiệu ứng lửa nổi bật, hợp bán theo cặp với Rengoku.', 'figure', 1080000::numeric, 1450000::numeric, '/images/products/demon-slayer-logo.svg'),
            ('rengoku-flame-hashira-ds', 'Mô hình Kyojuro Rengoku Trụ Cột Lửa - Thanh Gươm Diệt Quỷ', 'Rengoku là mẫu rất dễ chốt đơn nhờ độ nhận diện cao và màu sắc đẹp.', 'figure', 1240000::numeric, 1620000::numeric, '/images/products/demon-slayer-logo.svg'),
            ('luffy-gear-5-op', 'Mô hình Monkey D. Luffy Gear 5 - One Piece', 'Luffy Gear 5 là SKU ngôi sao cho nhóm khách One Piece.', 'figure', 1480000::numeric, 1920000::numeric, '/images/products/one-piece-logo.svg'),
            ('zoro-king-of-hell-op', 'Mô hình Roronoa Zoro King of Hell - One Piece', 'Zoro King of Hell rất hợp bán kèm với Luffy và poster One Piece.', 'figure', 1360000::numeric, 1780000::numeric, '/images/products/one-piece-logo.svg'),
            ('frieren-journey-end', 'Mô hình Frieren Hành Trình Cuối - Frieren', 'Frieren là mẫu nhẹ nhàng, hợp tệp khách thích visual tinh tế.', 'figure', 1190000::numeric, 1560000::numeric, '/images/products/frieren-logo.png'),
            ('anya-school-uniform-sxf', 'Nendoroid Anya Forger Đồng Phục Trường Học - Spy x Family', 'Anya là món quà tặng rất dễ bán nhờ độ dễ thương và độ phủ fandom cao.', 'nendoroid', 520000::numeric, 760000::numeric, '/images/products/spy-x-family-logo.svg'),
            ('loid-casual-sxf', 'Nendoroid Loid Forger Phiên Bản Thường - Spy x Family', 'Loid đi cùng Anya và Yor tạo thành bộ ba rất hợp basket family.', 'nendoroid', 540000::numeric, 790000::numeric, '/images/products/spy-x-family-logo.svg'),
            ('yor-thorn-princess-sxf', 'Figma Yor Forger Thorn Princess - Spy x Family', 'Yor có chất action rõ rệt, phù hợp nhóm khách thích pose linh hoạt.', 'figma', 990000::numeric, 1360000::numeric, '/images/products/spy-x-family-logo.svg'),
            ('denji-chainsaw-form-csm', 'Mô hình Denji Chainsaw Form - Chainsaw Man', 'Denji là item hot của nhóm Chainsaw Man, dễ tạo combo với Pochita.', 'figure', 1180000::numeric, 1540000::numeric, '/images/products/chainsaw-man-figurine.jpg'),
            ('power-blood-fiend-csm', 'Mô hình Power Blood Fiend - Chainsaw Man', 'Power tạo basket tốt khi đi cùng Denji và Pochita plush.', 'figure', 1160000::numeric, 1510000::numeric, '/images/products/chainsaw-man-logo.png'),
            ('hoshino-ai-stage-osk', 'Mô hình Hoshino Ai Phiên Bản Sân Khấu - Oshi no Ko', 'Hoshino Ai là sản phẩm tạo nhận diện tốt cho nhóm khách idol anime.', 'figure', 1240000::numeric, 1630000::numeric, '/images/products/oshi-no-ko-logo.svg'),
            ('oshi-no-ko-acrylic-stand', 'Bộ standee Oshi no Ko', 'Bộ standee nhỏ, giá thấp nhưng rất hợp bán kèm figure.', 'merchandise', 160000::numeric, 250000::numeric, '/images/products/oshi-no-ko-logo.svg'),
            ('jjk-acrylic-stand-vol1', 'Bộ standee Jujutsu Kaisen Tập 1', 'Phụ kiện JJK dễ chốt đơn khi đi cùng Gojo, Yuji, Sukuna.', 'merchandise', 180000::numeric, 280000::numeric, '/images/products/jujutsu-kaisen-logo.png'),
            ('op-wanted-poster-premium', 'Bộ poster treo tường One Piece', 'Poster One Piece là phụ kiện giá rẻ dễ thêm vào giỏ.', 'merchandise', 150000::numeric, 230000::numeric, '/images/products/one-piece-logo.svg'),
            ('ds-metal-keychain-box', 'Bộ móc khóa Thanh Gươm Diệt Quỷ', 'Móc khóa là món add-on tốt cho đơn hàng Demon Slayer.', 'merchandise', 140000::numeric, 210000::numeric, '/images/products/demon-slayer-logo.svg'),
            ('display-base-led-15cm', 'Đế LED trưng bày 15cm', 'Đế LED giúp tăng giá trị trưng bày cho các mô hình cao cấp.', 'merchandise', 120000::numeric, 185000::numeric, '/images/products/studio-ghibli.jpg'),
            ('anya-plush-28cm', 'Gấu bông Anya 28cm - Spy x Family', 'Gấu bông Anya bán rất chạy trong nhóm quà tặng và decor phòng.', 'plush', 240000::numeric, 360000::numeric, '/images/products/spy-x-family-logo.svg'),
            ('totoro-plush-35cm', 'Gấu bông Totoro 35cm - Ghibli', 'Totoro là mẫu gấu bông kinh điển, hợp mọi lứa tuổi.', 'plush', 260000::numeric, 390000::numeric, '/images/products/studio-ghibli.jpg'),
            ('pochita-plush-25cm', 'Gấu bông Pochita 25cm - Chainsaw Man', 'Pochita là SKU bền, dễ bán, hợp làm quà tặng.', 'plush', 220000::numeric, 340000::numeric, '/images/products/chainsaw-man-figurine.jpg'),
            ('fern-staff-frieren', 'Mô hình Fern Phép Trượng - Frieren', 'Fern là nhân vật đi cùng Frieren rất hợp để bán theo cặp.', 'figure', 1100000::numeric, 1470000::numeric, '/images/products/frieren-logo.png')
    ) AS r(slug, name, description, category_slug, import_price, sale_price, image_asset)
    JOIN category c ON c.slug = r.category_slug
    WHERE p.slug = r.slug;

    -- Insert new market-relevant products that were not in the previous seed.
    INSERT INTO product (product_id, name, slug, description, category_id, is_active, created_at)
    SELECT gen_random_uuid(), s.name, s.slug, s.description, c.category_id, TRUE, NOW()
    FROM (
        VALUES
            ('naruto-uzumaki-sage-mode', 'Mô hình Naruto Uzumaki Chế Độ Hiền Nhân - Naruto', 'Naruto ở trạng thái Hiền Nhân, mẫu rất dễ hút fan shonen.', 'figure', 1180000::numeric, 1540000::numeric, 34, '/images/products/naruto-cosplay.jpg'),
            ('naruto-sasuke-susanoo', 'Mô hình Sasuke Uchiha Susanoo - Naruto', 'Sasuke Susanoo là mẫu đi kèm tuyệt vời cho bộ sưu tập Naruto.', 'figure', 1210000::numeric, 1580000::numeric, 30, '/images/products/naruto-logo.svg'),
            ('naruto-kakashi-chidori', 'Mô hình Kakashi Hatake Chidori - Naruto', 'Kakashi là mẫu có độ nhận diện cao, rất dễ bán theo set.', 'figure', 1090000::numeric, 1440000::numeric, 28, '/images/products/naruto-logo.svg'),
            ('naruto-itachi-akatsuki', 'Mô hình Itachi Uchiha Akatsuki - Naruto', 'Itachi thuộc nhóm nhân vật luôn có nhu cầu ổn định.', 'figure', 1230000::numeric, 1600000::numeric, 26, '/images/products/naruto-logo.svg'),
            ('blue-lock-yoichi-isagi', 'Mô hình Yoichi Isagi - Blue Lock', 'Isagi là tâm điểm của nhóm Blue Lock, hợp basket với Nagi và Rin.', 'figure', 990000::numeric, 1330000::numeric, 40, '/images/products/blue-lock-logo.svg'),
            ('blue-lock-seishiro-nagi', 'Mô hình Seishiro Nagi - Blue Lock', 'Nagi có sức hút mạnh nhờ tạo hình gọn, đẹp và lạnh.', 'figure', 995000::numeric, 1340000::numeric, 36, '/images/products/blue-lock-logo.svg'),
            ('blue-lock-rin-itoshi', 'Mô hình Rin Itoshi - Blue Lock', 'Rin Itoshi là SKU rất hợp với tệp khách thích nhân vật ngầu.', 'figure', 1000000::numeric, 1350000::numeric, 34, '/images/products/blue-lock-logo.svg'),
            ('haikyuu-shoyo-hinata', 'Mô hình Shoyo Hinata - Haikyuu!!', 'Hinata bán tốt nhờ độ dễ thương và fandom thể thao anime.', 'figure', 970000::numeric, 1290000::numeric, 42, '/images/products/haikyuu-logo.png'),
            ('haikyuu-tobio-kageyama', 'Mô hình Tobio Kageyama - Haikyuu!!', 'Kageyama hợp bán kèm Hinata thành cặp đôi rất mạnh.', 'figure', 970000::numeric, 1290000::numeric, 40, '/images/products/haikyuu-logo.png'),
            ('haikyuu-kenma-kozume', 'Mô hình Kenma Kozume - Haikyuu!!', 'Kenma là mẫu được yêu thích trong nhóm khách thích visual nhẹ.', 'figure', 980000::numeric, 1300000::numeric, 24, '/images/products/haikyuu-logo.png'),
            ('ghibli-kiki-plush', 'Gấu bông Kiki - Ghibli', 'Kiki mang tông nhẹ nhàng, hợp nhóm khách yêu Ghibli.', 'plush', 250000::numeric, 370000::numeric, 44, '/images/products/studio-ghibli.jpg'),
            ('ghibli-no-face-plush', 'Gấu bông Vô Diện - Ghibli', 'Vô Diện là món quà rất hợp với fan Ghibli thích decor.', 'plush', 250000::numeric, 370000::numeric, 42, '/images/products/studio-ghibli.jpg'),
            ('ghibli-totoro-keyring', 'Móc khóa Totoro - Ghibli', 'Móc khóa Totoro là phụ kiện nhỏ nhưng bán khá đều.', 'merchandise', 130000::numeric, 190000::numeric, 100, '/images/products/studio-ghibli.jpg'),
            ('blue-lock-poster-set', 'Bộ poster Blue Lock', 'Bộ poster Blue Lock giúp tăng giá trị đơn hàng add-on.', 'merchandise', 145000::numeric, 225000::numeric, 80, '/images/products/blue-lock-logo.svg'),
            ('haikyuu-poster-set', 'Bộ poster Haikyuu!!', 'Poster Haikyuu dễ chốt khi khách mua figure bóng chuyền.', 'merchandise', 145000::numeric, 225000::numeric, 84, '/images/products/haikyuu-logo.png'),
                ('naruto-poster-set', 'Bộ poster Naruto', 'Poster Naruto là phụ kiện rẻ, phù hợp bundle shonen.', 'merchandise', 145000::numeric, 225000::numeric, 82, '/images/products/naruto-logo.svg'),
                ('manga-jujutsu-vol-01', 'Manga Jujutsu Kaisen Tập 01', 'Tập mở đầu Jujutsu Kaisen, phù hợp mua kèm Gojo hoặc Yuji figure.', 'manga', 42000::numeric, 65000::numeric, 120, '/images/products/manga-jujutsu-vol-01.svg'),
                ('manga-blue-lock-vol-01', 'Manga Blue Lock Tập 01', 'Blue Lock bản manga cho nhóm khách yêu bóng đá anime.', 'manga', 42000::numeric, 65000::numeric, 120, '/images/products/manga-blue-lock-vol-01.svg'),
                ('manga-frieren-vol-01', 'Manga Frieren Tập 01', 'Manga Frieren tông nhẹ, bán tốt cùng nhóm figure Frieren/Fern.', 'manga', 43000::numeric, 67000::numeric, 90, '/images/products/manga-frieren-vol-01.svg'),
                ('manga-one-piece-vol-108', 'Manga One Piece Tập 108', 'Tập mới One Piece có lực mua tốt trong nhóm fan Luffy và Zoro.', 'manga', 45000::numeric, 69000::numeric, 140, '/images/products/manga-one-piece-vol-108.svg')
    ) AS s(slug, name, description, category_slug, import_price, sale_price, stock_qty, image_asset)
    JOIN category c ON c.slug = s.category_slug
    WHERE NOT EXISTS (SELECT 1 FROM product p WHERE p.slug = s.slug);

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant') THEN
        INSERT INTO product_variant (variant_id, product_id, version, sku, price, sale_price, is_active, created_at)
        SELECT gen_random_uuid(), p.product_id, 'STANDARD', UPPER(REPLACE(p.slug, '-', '_')) || '_STD_2026', s.sale_price, s.sale_price, TRUE, NOW()
        FROM (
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
                ('yor-thorn-princess-sxf', 1360000::numeric),
                ('denji-chainsaw-form-csm', 1540000::numeric),
                ('power-blood-fiend-csm', 1510000::numeric),
                ('hoshino-ai-stage-osk', 1630000::numeric),
                ('oshi-no-ko-acrylic-stand', 250000::numeric),
                ('jjk-acrylic-stand-vol1', 280000::numeric),
                ('op-wanted-poster-premium', 230000::numeric),
                ('ds-metal-keychain-box', 210000::numeric),
                ('display-base-led-15cm', 185000::numeric),
                ('anya-plush-28cm', 360000::numeric),
                ('totoro-plush-35cm', 390000::numeric),
                ('pochita-plush-25cm', 340000::numeric),
                ('fern-staff-frieren', 1470000::numeric),
                ('naruto-uzumaki-sage-mode', 1540000::numeric),
                ('naruto-sasuke-susanoo', 1580000::numeric),
                ('naruto-kakashi-chidori', 1440000::numeric),
                ('naruto-itachi-akatsuki', 1600000::numeric),
                ('blue-lock-yoichi-isagi', 1330000::numeric),
                ('blue-lock-seishiro-nagi', 1340000::numeric),
                ('blue-lock-rin-itoshi', 1350000::numeric),
                ('haikyuu-shoyo-hinata', 1290000::numeric),
                ('haikyuu-tobio-kageyama', 1290000::numeric),
                ('haikyuu-kenma-kozume', 1300000::numeric),
                ('ghibli-kiki-plush', 370000::numeric),
                ('ghibli-no-face-plush', 370000::numeric),
                ('ghibli-totoro-keyring', 190000::numeric),
                ('blue-lock-poster-set', 225000::numeric),
                ('haikyuu-poster-set', 225000::numeric),
                ('naruto-poster-set', 225000::numeric),
                ('manga-jujutsu-vol-01', 65000::numeric),
                ('manga-blue-lock-vol-01', 65000::numeric),
                ('manga-frieren-vol-01', 67000::numeric),
                ('manga-one-piece-vol-108', 69000::numeric)
        ) AS s(slug, sale_price)
        JOIN product p ON p.slug = s.slug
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
                ('yor-thorn-princess-sxf', 1360000::numeric),
                ('denji-chainsaw-form-csm', 1540000::numeric),
                ('power-blood-fiend-csm', 1510000::numeric),
                ('hoshino-ai-stage-osk', 1630000::numeric),
                ('oshi-no-ko-acrylic-stand', 250000::numeric),
                ('jjk-acrylic-stand-vol1', 280000::numeric),
                ('op-wanted-poster-premium', 230000::numeric),
                ('ds-metal-keychain-box', 210000::numeric),
                ('display-base-led-15cm', 185000::numeric),
                ('anya-plush-28cm', 360000::numeric),
                ('totoro-plush-35cm', 390000::numeric),
                ('pochita-plush-25cm', 340000::numeric),
                ('fern-staff-frieren', 1470000::numeric),
                ('naruto-uzumaki-sage-mode', 1540000::numeric),
                ('naruto-sasuke-susanoo', 1580000::numeric),
                ('naruto-kakashi-chidori', 1440000::numeric),
                ('naruto-itachi-akatsuki', 1600000::numeric),
                ('blue-lock-yoichi-isagi', 1330000::numeric),
                ('blue-lock-seishiro-nagi', 1340000::numeric),
                ('blue-lock-rin-itoshi', 1350000::numeric),
                ('haikyuu-shoyo-hinata', 1290000::numeric),
                ('haikyuu-tobio-kageyama', 1290000::numeric),
                ('haikyuu-kenma-kozume', 1300000::numeric),
                ('ghibli-kiki-plush', 370000::numeric),
                ('ghibli-no-face-plush', 370000::numeric),
                ('ghibli-totoro-keyring', 190000::numeric),
                ('blue-lock-poster-set', 225000::numeric),
                ('haikyuu-poster-set', 225000::numeric),
                ('naruto-poster-set', 225000::numeric),
                ('manga-jujutsu-vol-01', 65000::numeric),
                ('manga-blue-lock-vol-01', 65000::numeric),
                ('manga-frieren-vol-01', 67000::numeric),
                ('manga-one-piece-vol-108', 69000::numeric)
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
                    ('yor-thorn-princess-sxf', 990000::numeric, 1360000::numeric),
                    ('denji-chainsaw-form-csm', 1180000::numeric, 1540000::numeric),
                    ('power-blood-fiend-csm', 1160000::numeric, 1510000::numeric),
                    ('hoshino-ai-stage-osk', 1240000::numeric, 1630000::numeric),
                    ('oshi-no-ko-acrylic-stand', 160000::numeric, 250000::numeric),
                    ('jjk-acrylic-stand-vol1', 180000::numeric, 280000::numeric),
                    ('op-wanted-poster-premium', 150000::numeric, 230000::numeric),
                    ('ds-metal-keychain-box', 140000::numeric, 210000::numeric),
                    ('display-base-led-15cm', 120000::numeric, 185000::numeric),
                    ('anya-plush-28cm', 240000::numeric, 360000::numeric),
                    ('totoro-plush-35cm', 260000::numeric, 390000::numeric),
                    ('pochita-plush-25cm', 220000::numeric, 340000::numeric),
                    ('fern-staff-frieren', 1100000::numeric, 1470000::numeric),
                    ('naruto-uzumaki-sage-mode', 1180000::numeric, 1540000::numeric),
                    ('naruto-sasuke-susanoo', 1210000::numeric, 1580000::numeric),
                    ('naruto-kakashi-chidori', 1090000::numeric, 1440000::numeric),
                    ('naruto-itachi-akatsuki', 1230000::numeric, 1600000::numeric),
                    ('blue-lock-yoichi-isagi', 990000::numeric, 1330000::numeric),
                    ('blue-lock-seishiro-nagi', 995000::numeric, 1340000::numeric),
                    ('blue-lock-rin-itoshi', 1000000::numeric, 1350000::numeric),
                    ('haikyuu-shoyo-hinata', 970000::numeric, 1290000::numeric),
                    ('haikyuu-tobio-kageyama', 970000::numeric, 1290000::numeric),
                    ('haikyuu-kenma-kozume', 980000::numeric, 1300000::numeric),
                    ('ghibli-kiki-plush', 250000::numeric, 370000::numeric),
                    ('ghibli-no-face-plush', 250000::numeric, 370000::numeric),
                    ('ghibli-totoro-keyring', 130000::numeric, 190000::numeric),
                    ('blue-lock-poster-set', 145000::numeric, 225000::numeric),
                    ('haikyuu-poster-set', 145000::numeric, 225000::numeric),
                        ('naruto-poster-set', 145000::numeric, 225000::numeric),
                        ('manga-jujutsu-vol-01', 42000::numeric, 65000::numeric),
                        ('manga-blue-lock-vol-01', 42000::numeric, 65000::numeric),
                        ('manga-frieren-vol-01', 43000::numeric, 67000::numeric),
                        ('manga-one-piece-vol-108', 45000::numeric, 69000::numeric)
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
                    ('yor-thorn-princess-sxf', 990000::numeric, 1360000::numeric),
                    ('denji-chainsaw-form-csm', 1180000::numeric, 1540000::numeric),
                    ('power-blood-fiend-csm', 1160000::numeric, 1510000::numeric),
                    ('hoshino-ai-stage-osk', 1240000::numeric, 1630000::numeric),
                    ('oshi-no-ko-acrylic-stand', 160000::numeric, 250000::numeric),
                    ('jjk-acrylic-stand-vol1', 180000::numeric, 280000::numeric),
                    ('op-wanted-poster-premium', 150000::numeric, 230000::numeric),
                    ('ds-metal-keychain-box', 140000::numeric, 210000::numeric),
                    ('display-base-led-15cm', 120000::numeric, 185000::numeric),
                    ('anya-plush-28cm', 240000::numeric, 360000::numeric),
                    ('totoro-plush-35cm', 260000::numeric, 390000::numeric),
                    ('pochita-plush-25cm', 220000::numeric, 340000::numeric),
                    ('fern-staff-frieren', 1100000::numeric, 1470000::numeric),
                    ('naruto-uzumaki-sage-mode', 1180000::numeric, 1540000::numeric),
                    ('naruto-sasuke-susanoo', 1210000::numeric, 1580000::numeric),
                    ('naruto-kakashi-chidori', 1090000::numeric, 1440000::numeric),
                    ('naruto-itachi-akatsuki', 1230000::numeric, 1600000::numeric),
                    ('blue-lock-yoichi-isagi', 990000::numeric, 1330000::numeric),
                    ('blue-lock-seishiro-nagi', 995000::numeric, 1340000::numeric),
                    ('blue-lock-rin-itoshi', 1000000::numeric, 1350000::numeric),
                    ('haikyuu-shoyo-hinata', 970000::numeric, 1290000::numeric),
                    ('haikyuu-tobio-kageyama', 970000::numeric, 1290000::numeric),
                    ('haikyuu-kenma-kozume', 980000::numeric, 1300000::numeric),
                    ('ghibli-kiki-plush', 250000::numeric, 370000::numeric),
                    ('ghibli-no-face-plush', 250000::numeric, 370000::numeric),
                    ('ghibli-totoro-keyring', 130000::numeric, 190000::numeric),
                    ('blue-lock-poster-set', 145000::numeric, 225000::numeric),
                    ('haikyuu-poster-set', 145000::numeric, 225000::numeric),
                    ('naruto-poster-set', 145000::numeric, 225000::numeric),
                    ('manga-jujutsu-vol-01', 42000::numeric, 65000::numeric),
                    ('manga-blue-lock-vol-01', 42000::numeric, 65000::numeric),
                    ('manga-frieren-vol-01', 43000::numeric, 67000::numeric),
                    ('manga-one-piece-vol-108', 45000::numeric, 69000::numeric)
            ) AS s(slug, import_price, sale_price) ON s.slug = p.slug
            WHERE NOT EXISTS (
                SELECT 1 FROM price pr2 WHERE pr2.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
            UPDATE image_product ip
            SET url = s.image_asset,
                is_main = TRUE,
                created_at = COALESCE(ip.created_at, NOW())
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            JOIN (
                VALUES
                    ('gojo-infinity-void-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('sukuna-throne-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('yuji-black-flash-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('tanjiro-hinokami-ds', '/images/products/demon-slayer-logo.svg'),
                    ('rengoku-flame-hashira-ds', '/images/products/demon-slayer-logo.svg'),
                    ('luffy-gear-5-op', '/images/products/one-piece-logo.svg'),
                    ('zoro-king-of-hell-op', '/images/products/one-piece-logo.svg'),
                    ('frieren-journey-end', '/images/products/frieren-logo.png'),
                    ('anya-school-uniform-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('loid-casual-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('yor-thorn-princess-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('denji-chainsaw-form-csm', '/images/products/chainsaw-man-figurine.jpg'),
                    ('power-blood-fiend-csm', '/images/products/chainsaw-man-logo.png'),
                    ('hoshino-ai-stage-osk', '/images/products/oshi-no-ko-logo.svg'),
                    ('oshi-no-ko-acrylic-stand', '/images/products/oshi-no-ko-logo.svg'),
                    ('jjk-acrylic-stand-vol1', '/images/products/jujutsu-kaisen-logo.png'),
                    ('op-wanted-poster-premium', '/images/products/one-piece-logo.svg'),
                    ('ds-metal-keychain-box', '/images/products/demon-slayer-logo.svg'),
                    ('display-base-led-15cm', '/images/products/studio-ghibli.jpg'),
                    ('anya-plush-28cm', '/images/products/spy-x-family-logo.svg'),
                    ('totoro-plush-35cm', '/images/products/studio-ghibli.jpg'),
                    ('pochita-plush-25cm', '/images/products/chainsaw-man-figurine.jpg'),
                    ('fern-staff-frieren', '/images/products/frieren-logo.png'),
                    ('naruto-uzumaki-sage-mode', '/images/products/naruto-cosplay.jpg'),
                    ('naruto-sasuke-susanoo', '/images/products/naruto-logo.svg'),
                    ('naruto-kakashi-chidori', '/images/products/naruto-logo.svg'),
                    ('naruto-itachi-akatsuki', '/images/products/naruto-logo.svg'),
                    ('blue-lock-yoichi-isagi', '/images/products/blue-lock-logo.svg'),
                    ('blue-lock-seishiro-nagi', '/images/products/blue-lock-logo.svg'),
                    ('blue-lock-rin-itoshi', '/images/products/blue-lock-logo.svg'),
                    ('haikyuu-shoyo-hinata', '/images/products/haikyuu-logo.png'),
                    ('haikyuu-tobio-kageyama', '/images/products/haikyuu-logo.png'),
                    ('haikyuu-kenma-kozume', '/images/products/haikyuu-logo.png'),
                    ('ghibli-kiki-plush', '/images/products/studio-ghibli.jpg'),
                    ('ghibli-no-face-plush', '/images/products/studio-ghibli.jpg'),
                    ('ghibli-totoro-keyring', '/images/products/studio-ghibli.jpg'),
                    ('blue-lock-poster-set', '/images/products/blue-lock-logo.svg'),
                    ('haikyuu-poster-set', '/images/products/haikyuu-logo.png'),
                        ('naruto-poster-set', '/images/products/naruto-logo.svg'),
                        ('manga-jujutsu-vol-01', '/images/products/manga-jujutsu-vol-01.svg'),
                        ('manga-blue-lock-vol-01', '/images/products/manga-blue-lock-vol-01.svg'),
                        ('manga-frieren-vol-01', '/images/products/manga-frieren-vol-01.svg'),
                        ('manga-one-piece-vol-108', '/images/products/manga-one-piece-vol-108.svg')
            ) AS s(slug, image_asset) ON s.slug = p.slug
            WHERE ip.variant_id = pv.variant_id;

            INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
            SELECT gen_random_uuid(), pv.variant_id, s.image_asset, TRUE, NOW()
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            JOIN (
                VALUES
                    ('gojo-infinity-void-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('sukuna-throne-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('yuji-black-flash-jjk', '/images/products/jujutsu-kaisen-logo.png'),
                    ('tanjiro-hinokami-ds', '/images/products/demon-slayer-logo.svg'),
                    ('rengoku-flame-hashira-ds', '/images/products/demon-slayer-logo.svg'),
                    ('luffy-gear-5-op', '/images/products/one-piece-logo.svg'),
                    ('zoro-king-of-hell-op', '/images/products/one-piece-logo.svg'),
                    ('frieren-journey-end', '/images/products/frieren-logo.png'),
                    ('anya-school-uniform-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('loid-casual-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('yor-thorn-princess-sxf', '/images/products/spy-x-family-logo.svg'),
                    ('denji-chainsaw-form-csm', '/images/products/chainsaw-man-figurine.jpg'),
                    ('power-blood-fiend-csm', '/images/products/chainsaw-man-logo.png'),
                    ('hoshino-ai-stage-osk', '/images/products/oshi-no-ko-logo.svg'),
                    ('oshi-no-ko-acrylic-stand', '/images/products/oshi-no-ko-logo.svg'),
                    ('jjk-acrylic-stand-vol1', '/images/products/jujutsu-kaisen-logo.png'),
                    ('op-wanted-poster-premium', '/images/products/one-piece-logo.svg'),
                    ('ds-metal-keychain-box', '/images/products/demon-slayer-logo.svg'),
                    ('display-base-led-15cm', '/images/products/studio-ghibli.jpg'),
                    ('anya-plush-28cm', '/images/products/spy-x-family-logo.svg'),
                    ('totoro-plush-35cm', '/images/products/studio-ghibli.jpg'),
                    ('pochita-plush-25cm', '/images/products/chainsaw-man-figurine.jpg'),
                    ('fern-staff-frieren', '/images/products/frieren-logo.png'),
                    ('naruto-uzumaki-sage-mode', '/images/products/naruto-cosplay.jpg'),
                    ('naruto-sasuke-susanoo', '/images/products/naruto-logo.svg'),
                    ('naruto-kakashi-chidori', '/images/products/naruto-logo.svg'),
                    ('naruto-itachi-akatsuki', '/images/products/naruto-logo.svg'),
                    ('blue-lock-yoichi-isagi', '/images/products/blue-lock-logo.svg'),
                    ('blue-lock-seishiro-nagi', '/images/products/blue-lock-logo.svg'),
                    ('blue-lock-rin-itoshi', '/images/products/blue-lock-logo.svg'),
                    ('haikyuu-shoyo-hinata', '/images/products/haikyuu-logo.png'),
                    ('haikyuu-tobio-kageyama', '/images/products/haikyuu-logo.png'),
                    ('haikyuu-kenma-kozume', '/images/products/haikyuu-logo.png'),
                    ('ghibli-kiki-plush', '/images/products/studio-ghibli.jpg'),
                    ('ghibli-no-face-plush', '/images/products/studio-ghibli.jpg'),
                    ('ghibli-totoro-keyring', '/images/products/studio-ghibli.jpg'),
                    ('blue-lock-poster-set', '/images/products/blue-lock-logo.svg'),
                    ('haikyuu-poster-set', '/images/products/haikyuu-logo.png'),
                    ('naruto-poster-set', '/images/products/naruto-logo.svg'),
                    ('manga-jujutsu-vol-01', '/images/products/manga-jujutsu-vol-01.svg'),
                    ('manga-blue-lock-vol-01', '/images/products/manga-blue-lock-vol-01.svg'),
                    ('manga-frieren-vol-01', '/images/products/manga-frieren-vol-01.svg'),
                    ('manga-one-piece-vol-108', '/images/products/manga-one-piece-vol-108.svg')
            ) AS s(slug, image_asset) ON s.slug = p.slug
            WHERE NOT EXISTS (
                SELECT 1 FROM image_product ip2 WHERE ip2.variant_id = pv.variant_id
            );
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse') THEN
            INSERT INTO warehouse (warehouse_id, name, location, created_at)
            SELECT gen_random_uuid(), 'Kho chính', 'HCM main stock', NOW()
            WHERE NOT EXISTS (SELECT 1 FROM warehouse WHERE lower(name) = 'kho chính');
        END IF;

        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inventory')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse')
        THEN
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
                    ('yor-thorn-princess-sxf', 22),
                    ('denji-chainsaw-form-csm', 20),
                    ('power-blood-fiend-csm', 18),
                    ('hoshino-ai-stage-osk', 20),
                    ('oshi-no-ko-acrylic-stand', 80),
                    ('jjk-acrylic-stand-vol1', 90),
                    ('op-wanted-poster-premium', 92),
                    ('ds-metal-keychain-box', 95),
                    ('display-base-led-15cm', 120),
                    ('anya-plush-28cm', 58),
                    ('totoro-plush-35cm', 50),
                    ('pochita-plush-25cm', 54),
                    ('fern-staff-frieren', 24),
                    ('naruto-uzumaki-sage-mode', 34),
                    ('naruto-sasuke-susanoo', 30),
                    ('naruto-kakashi-chidori', 28),
                    ('naruto-itachi-akatsuki', 26),
                    ('blue-lock-yoichi-isagi', 40),
                    ('blue-lock-seishiro-nagi', 36),
                    ('blue-lock-rin-itoshi', 34),
                    ('haikyuu-shoyo-hinata', 42),
                    ('haikyuu-tobio-kageyama', 40),
                    ('haikyuu-kenma-kozume', 24),
                    ('ghibli-kiki-plush', 44),
                    ('ghibli-no-face-plush', 42),
                    ('ghibli-totoro-keyring', 100),
                    ('blue-lock-poster-set', 80),
                    ('haikyuu-poster-set', 84),
                        ('naruto-poster-set', 82),
                        ('manga-jujutsu-vol-01', 120),
                        ('manga-blue-lock-vol-01', 120),
                        ('manga-frieren-vol-01', 90),
                        ('manga-one-piece-vol-108', 140)
            ) AS s(slug, stock_qty)
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            CROSS JOIN (
                SELECT warehouse_id
                FROM warehouse
                WHERE lower(name) IN ('default warehouse', 'kho chính')
                ORDER BY created_at ASC NULLS LAST, warehouse_id ASC
                LIMIT 1
            ) AS w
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
    WHERE lower(role_name) = 'customer'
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
        VALUES (gen_random_uuid(), 'demo.khachhang', 'demo.khachhang@toytoishop.local', 'demo123456', v_customer_role_id, TRUE, NOW(), '0909009009');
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

    IF NOT EXISTS (SELECT 1 FROM orders WHERE note LIKE 'seed-vn-market-2026-%') THEN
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
            '123 Anime Street, Hồ Chí Minh',
            '0909009009',
            t.shipping_name,
            NOW() - (t.idx || ' days')::interval,
            t.note_tag
        FROM (
            VALUES
                (1, 'COMPLETED', 'seed-vn-market-2026-01', 'Nguyễn Minh Anh'),
                (2, 'DELIVERED',  'seed-vn-market-2026-02', 'Trần Quỳnh Chi'),
                (3, 'SHIPPED',    'seed-vn-market-2026-03', 'Lê Đức Huy'),
                (4, 'PAID',       'seed-vn-market-2026-04', 'Phạm Bảo Ngọc'),
                (5, 'COMPLETED',  'seed-vn-market-2026-05', 'Nguyễn Minh Khoa'),
                (6, 'DELIVERED',  'seed-vn-market-2026-06', 'Võ Thùy Linh'),
                (7, 'SHIPPED',    'seed-vn-market-2026-07', 'Đoàn Gia Bảo'),
                (8, 'COMPLETED',  'seed-vn-market-2026-08', 'Bùi Thanh Tùng'),
                (9, 'DELIVERED',  'seed-vn-market-2026-09', 'Hoàng Kim Ngân'),
                (10,'PAID',       'seed-vn-market-2026-10', 'Phạm Quốc Việt'),
                (11,'COMPLETED',  'seed-vn-market-2026-11', 'Nguyễn Hoàng Y'),
                (12,'DELIVERED',  'seed-vn-market-2026-12', 'Trần Gia Hân')
        ) AS t(idx, status, note_tag, shipping_name);

        INSERT INTO order_detail (order_id, variant_id, unit_price, quantity)
        SELECT
            o.order_id,
            pp.variant_id,
            pp.unit_price,
            i.qty
        FROM (
            VALUES
                ('seed-vn-market-2026-01', 'gojo-infinity-void-jjk', 1),
                ('seed-vn-market-2026-01', 'yuji-black-flash-jjk', 1),
                ('seed-vn-market-2026-01', 'jjk-acrylic-stand-vol1', 2),
                ('seed-vn-market-2026-01', 'manga-jujutsu-vol-01', 1),

                ('seed-vn-market-2026-02', 'tanjiro-hinokami-ds', 1),
                ('seed-vn-market-2026-02', 'rengoku-flame-hashira-ds', 1),
                ('seed-vn-market-2026-02', 'ds-metal-keychain-box', 2),

                ('seed-vn-market-2026-03', 'naruto-uzumaki-sage-mode', 1),
                ('seed-vn-market-2026-03', 'naruto-sasuke-susanoo', 1),
                ('seed-vn-market-2026-03', 'naruto-poster-set', 1),

                ('seed-vn-market-2026-04', 'naruto-kakashi-chidori', 1),
                ('seed-vn-market-2026-04', 'naruto-itachi-akatsuki', 1),
                ('seed-vn-market-2026-04', 'naruto-poster-set', 2),

                ('seed-vn-market-2026-05', 'blue-lock-yoichi-isagi', 1),
                ('seed-vn-market-2026-05', 'blue-lock-seishiro-nagi', 1),
                ('seed-vn-market-2026-05', 'blue-lock-poster-set', 2),

                ('seed-vn-market-2026-06', 'blue-lock-yoichi-isagi', 1),
                ('seed-vn-market-2026-06', 'blue-lock-rin-itoshi', 1),
                ('seed-vn-market-2026-06', 'blue-lock-poster-set', 1),
                ('seed-vn-market-2026-06', 'manga-blue-lock-vol-01', 1),

                ('seed-vn-market-2026-07', 'haikyuu-shoyo-hinata', 1),
                ('seed-vn-market-2026-07', 'haikyuu-tobio-kageyama', 1),
                ('seed-vn-market-2026-07', 'haikyuu-poster-set', 2),

                ('seed-vn-market-2026-08', 'haikyuu-shoyo-hinata', 1),
                ('seed-vn-market-2026-08', 'haikyuu-kenma-kozume', 1),
                ('seed-vn-market-2026-08', 'haikyuu-poster-set', 1),

                ('seed-vn-market-2026-09', 'anya-school-uniform-sxf', 1),
                ('seed-vn-market-2026-09', 'loid-casual-sxf', 1),
                ('seed-vn-market-2026-09', 'yor-thorn-princess-sxf', 1),

                ('seed-vn-market-2026-10', 'luffy-gear-5-op', 1),
                ('seed-vn-market-2026-10', 'zoro-king-of-hell-op', 1),
                ('seed-vn-market-2026-10', 'op-wanted-poster-premium', 2),
                ('seed-vn-market-2026-10', 'manga-one-piece-vol-108', 1),

                ('seed-vn-market-2026-11', 'frieren-journey-end', 1),
                ('seed-vn-market-2026-11', 'fern-staff-frieren', 1),
                ('seed-vn-market-2026-11', 'totoro-plush-35cm', 1),
                ('seed-vn-market-2026-11', 'manga-frieren-vol-01', 1),

                ('seed-vn-market-2026-12', 'denji-chainsaw-form-csm', 1),
                ('seed-vn-market-2026-12', 'power-blood-fiend-csm', 1),
                ('seed-vn-market-2026-12', 'pochita-plush-25cm', 2)
        ) AS i(note_tag, slug, qty)
        JOIN orders o ON o.note = i.note_tag
        JOIN (
            SELECT
                p.slug,
                pv.variant_id,
                COALESCE(pr.sale_price, pv.sale_price, pv.price, 0) AS unit_price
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
        ) AS pp ON pp.slug = i.slug
        WHERE NOT EXISTS (
            SELECT 1
            FROM order_detail od
            WHERE od.order_id = o.order_id
              AND od.variant_id = pp.variant_id
        );

        UPDATE orders o
        SET total_amount = COALESCE((
            SELECT SUM(od.unit_price * od.quantity)
            FROM order_detail od
            WHERE od.order_id = o.order_id
        ), 0) + COALESCE(o.shipping_fee, 0)
        WHERE o.note LIKE 'seed-vn-market-2026-%';
    END IF;
END $$;
