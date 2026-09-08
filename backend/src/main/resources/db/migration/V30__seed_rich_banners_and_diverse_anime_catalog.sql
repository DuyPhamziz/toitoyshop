-- V30: Seed rich high-converting anime banners and diverse product catalog
-- 1. Refresh banners with dedicated high-res SVG assets for Hero, Section, and Grid slots.
-- 2. Add high-demand anime figures (Gundam Aerial, Goku Ultra Instinct, Levi Ackerman, Raiden Shogun, Sung Jinwoo, etc.).
-- 3. Ensure all variants, prices, inventory, and images are properly synchronized.

-- ==========================================
-- 1. SEED BANNERS
-- ==========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'banners') THEN
        -- Deactivate old banners
        UPDATE banners SET b_status = 'inactive' WHERE b_status = 'active';

        -- Insert fresh active banners
        INSERT INTO banners (b_id, b_title, b_subtitle, b_description, b_image_url, b_link_url, b_cta_text, b_cta_link, b_position, b_status, b_priority, b_created_at)
        VALUES
          -- HERO BANNERS (Full-width slider)
          (
            gen_random_uuid(),
            'Lễ Hội Figure Anime Mùa Hè 2026 – Giảm Đến 50%',
            'SUMMER FESTIVAL 2026',
            'Hơn 500+ mẫu mô hình chính hãng từ GoodSmile, Bandai, Kotobukiya đã cập bến. Freeship đơn từ 500K!',
            '/api/banners/images/banner-summer-sale.jpg',
            '/products',
            'Săn Deal Ngay',
            '/products',
            'hero',
            'active',
            100,
            NOW()
          ),
          (
            gen_random_uuid(),
            'One Piece Wano Kuni – Luffy Gear 5 & Zoro King of Hell',
            'BỘ SƯU TẬP VUA HẢI TẶC',
            'Thần Mặt Trời Nika bùng nổ sức mạnh! Mô hình tỉ lệ 1/6 với hiệu ứng sấm sét đỉnh cao.',
            '/api/banners/images/banner-one-piece.jpg',
            '/products?category=figure',
            'Khám Phá Ngay',
            '/products?category=figure',
            'hero',
            'active',
            95,
            NOW()
          ),
          (
            gen_random_uuid(),
            'Jujutsu Kaisen S2 – Satoru Gojo & Ryomen Sukuna',
            'VÔ LƯỢNG KHÔNG XỨ',
            'Đỉnh cao chú thuật sư mạnh nhất thế giới. Mô hình tỉ lệ chuẩn với chi tiết Lục Nhãn cực nét.',
            '/api/banners/images/banner-jjk-gojo.jpg',
            '/products?category=figure',
            'Xem Collection',
            '/products?category=figure',
            'hero',
            'active',
            90,
            NOW()
          ),
          (
            gen_random_uuid(),
            'Gundam & Gunpla Zone – Mecha Builders',
            'BANDAI SPIRITS CHÍNH HÃNG',
            'Khám phá thế giới Gunpla với các cấp độ HG, RG, MG, PG siêu chi tiết. Tặng kèm kìm chuyên dụng.',
            '/api/banners/images/banner-gundam-mecha.jpg',
            '/products?category=model-kit',
            'Mua Gunpla',
            '/products?category=model-kit',
            'hero',
            'active',
            85,
            NOW()
          ),

          -- SECTION BANNERS (Horizontal full strip)
          (
            gen_random_uuid(),
            'Ưu Đãi Hội Viên Otaku VIP',
            'CHƯƠNG TRÌNH ĐẶC QUYỀN',
            'Tích điểm đổi voucher 200K, nhận thông báo sớm các đợt mở bán Figure Pre-Order độc quyền.',
            '/api/banners/images/banner-section-vip.jpg',
            '/profile',
            'Đăng Ký Ngay',
            '/profile',
            'section',
            'active',
            70,
            NOW()
          ),
          (
            gen_random_uuid(),
            'Mở Cổng Pre-Order Figure 2026',
            'DỰ ÁN PHÁT HÀNH 2026',
            'Đặt cọc giữ slot mô hình đợt 1 với mức giá tốt nhất, kèm quà tặng Acrylic Standee bản quyền.',
            '/api/banners/images/banner-section-preorder.jpg',
            '/products',
            'Xem Danh Sách',
            '/products',
            'section',
            'active',
            65,
            NOW()
          ),

          -- GRID BANNERS (Promotional promo cards)
          (
            gen_random_uuid(),
            'Freeship Đơn Từ 500K',
            'CHÍNH SÁCH VẬN CHUYỂN',
            'Đóng gói bọc xốp 3 lớp chống sốc an toàn tuyệt đối',
            '/api/banners/images/banner-grid-freeship.jpg',
            '/products',
            'Khám Phá Ngay',
            '/products',
            'grid',
            'active',
            50,
            NOW()
          ),
          (
            gen_random_uuid(),
            'Bộ Sưu Tập Nendoroid Chibi',
            'THẾ GIỚI CHIBI',
            'Mua 2 mẫu giảm thêm 15%, đủ fandom hot nhất',
            '/api/banners/images/banner-grid-nendoroid.jpg',
            '/products?category=nendoroid',
            'Xem Nendoroid',
            '/products?category=nendoroid',
            'grid',
            'active',
            45,
            NOW()
          ),
          (
            gen_random_uuid(),
            'Manga Bản Quyền Tiếng Việt',
            'MANGA CHÍNH HÃNG',
            'Cập nhật các tập truyện mới nhất từ NXB Kim Đồng & Trẻ',
            '/api/banners/images/banner-grid-manga.jpg',
            '/products?category=manga',
            'Xem Manga',
            '/products?category=manga',
            'grid',
            'active',
            40,
            NOW()
          );
    END IF;
END $$;


-- ==========================================
-- 2. SEED DIVERSE ANIME PRODUCTS
-- ==========================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product') THEN
        RETURN;
    END IF;

    -- Insert new diverse anime products
    INSERT INTO product (product_id, name, slug, description, category_id, is_active, created_at)
    SELECT gen_random_uuid(), s.name, s.slug, s.description, c.category_id, TRUE, NOW()
    FROM (
        VALUES
            ('gundam-aerial-hg-144', 'Mô hình HG 1/144 Gundam Aerial - Witch from Mercury', 'Gunpla chính hãng Bandai Spirits với hệ thống GUND-BIT tái hiện chuyển động chuẩn anime.', 'model-kit', 380000::numeric, 550000::numeric, 45),
            ('dragon-ball-goku-ui', 'Mô hình Son Goku Bản Năng Vô Cực - Dragon Ball Super', 'Figure Son Goku trạng thái Ultra Instinct tóc bạc, khí tức thần thánh tỏa sáng cực đẹp.', 'figure', 980000::numeric, 1350000::numeric, 35),
            ('aot-levi-ackerman-captain', 'Mô hình Đại Đội Trưởng Levi Ackerman - Attack on Titan', 'Levi Ackerman với bộ cơ động 3D và song đao sắc bén, tư thế chiến đấu kinh điển.', 'figure', 1050000::numeric, 1420000::numeric, 28),
            ('genshin-raiden-shogun-statue', 'Mô hình Lôi Thần Raiden Shogun - Genshin Impact', 'Raiden Shogun thi triển Musou no Hitotachi với hiệu ứng sấm sét Lôi Quốc Inazuma tuyệt đẹp.', 'figure', 1250000::numeric, 1650000::numeric, 30),
            ('solo-leveling-sung-jinwoo', 'Mô hình Sung Jinwoo Chúa Tể Bóng Tối - Solo Leveling', 'Thợ săn cấp S Sung Jinwoo triệu hồi đội quân bóng tối Arise, hiệu ứng ma thuật xanh tím.', 'figure', 1100000::numeric, 1490000::numeric, 40),
            ('manga-kimetsu-vol-01', 'Manga Thanh Gươm Diệt Quỷ Tập 01', 'Tập mở đầu hành trình diệt quỷ cứu em gái của Tanjiro Kamado. Bản dịch tiếng Việt bản quyền.', 'manga', 30000::numeric, 45000::numeric, 150),
            ('manga-spy-family-vol-01', 'Manga Spy x Family Tập 01', 'Gia đình Forger ra mắt với điệp viên Twilight, sát thủ Yor và bé Anya đọc suy nghĩ.', 'manga', 30000::numeric, 45000::numeric, 150),
            ('naruto-kurama-link-mode', 'Mô hình Naruto Uzumaki Kurama Link Mode - Naruto Shippuden', 'Naruto hợp nhất sức mạnh Cửu Vĩ Kurama toàn thân phát sáng ấn tượng.', 'figure', 1150000::numeric, 1590000::numeric, 32),
            ('chainsaw-man-denji-figma', 'Figma Denji Khớp Động - Chainsaw Man', 'Figma khớp linh hoạt cho phép đổi đầu người/quỷ cưa và tạo mọi tư thế chiến đấu.', 'figma', 950000::numeric, 1280000::numeric, 25)
    ) AS s(slug, name, description, category_slug, import_price, sale_price, stock_qty)
    JOIN category c ON c.slug = s.category_slug
    WHERE NOT EXISTS (SELECT 1 FROM product p WHERE p.slug = s.slug);

    -- ==========================================
    -- 3. SEED PRODUCT VARIANTS
    -- ==========================================
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'product_variant') THEN
        INSERT INTO product_variant (variant_id, product_id, version, sku, price, sale_price, is_active, created_at)
        SELECT gen_random_uuid(), p.product_id, 'STANDARD', UPPER(REPLACE(p.slug, '-', '_')) || '_STD_2026', s.sale_price, s.sale_price, TRUE, NOW()
        FROM (
            VALUES
                ('gundam-aerial-hg-144', 550000::numeric),
                ('dragon-ball-goku-ui', 1350000::numeric),
                ('aot-levi-ackerman-captain', 1420000::numeric),
                ('genshin-raiden-shogun-statue', 1650000::numeric),
                ('solo-leveling-sung-jinwoo', 1490000::numeric),
                ('manga-kimetsu-vol-01', 45000::numeric),
                ('manga-spy-family-vol-01', 45000::numeric),
                ('naruto-kurama-link-mode', 1590000::numeric),
                ('chainsaw-man-denji-figma', 1280000::numeric)
        ) AS s(slug, sale_price)
        JOIN product p ON p.slug = s.slug
        WHERE NOT EXISTS (
            SELECT 1
            FROM product_variant pv
            WHERE pv.product_id = p.product_id
              AND pv.deleted_at IS NULL
              AND pv.is_active = TRUE
        );

        -- ==========================================
        -- 4. SEED PRICES (if price table exists)
        -- ==========================================
        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'price') THEN
            INSERT INTO price (price_id, variant_id, import_price, sale_price, created_at)
            SELECT gen_random_uuid(), pv.variant_id, s.import_price, s.sale_price, NOW()
            FROM product p
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            JOIN (
                VALUES
                    ('gundam-aerial-hg-144', 380000::numeric, 550000::numeric),
                    ('dragon-ball-goku-ui', 980000::numeric, 1350000::numeric),
                    ('aot-levi-ackerman-captain', 1050000::numeric, 1420000::numeric),
                    ('genshin-raiden-shogun-statue', 1250000::numeric, 1650000::numeric),
                    ('solo-leveling-sung-jinwoo', 1100000::numeric, 1490000::numeric),
                    ('manga-kimetsu-vol-01', 30000::numeric, 45000::numeric),
                    ('manga-spy-family-vol-01', 30000::numeric, 45000::numeric),
                    ('naruto-kurama-link-mode', 1150000::numeric, 1590000::numeric),
                    ('chainsaw-man-denji-figma', 950000::numeric, 1280000::numeric)
            ) AS s(slug, import_price, sale_price) ON s.slug = p.slug
            WHERE NOT EXISTS (
                SELECT 1 FROM price pr2 WHERE pr2.variant_id = pv.variant_id
            );
        END IF;

        -- ==========================================
        -- 5. SEED IMAGE_PRODUCT (Named by product slug)
        -- ==========================================
        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
            UPDATE image_product ip
            SET url = '/api/products/images/' || p.slug || '.jpg',
                is_main = TRUE
            FROM product_variant pv
            JOIN product p ON p.product_id = pv.product_id
            WHERE ip.variant_id = pv.variant_id
              AND p.slug IS NOT NULL;

            INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
            SELECT
                gen_random_uuid(),
                pv.variant_id,
                '/api/products/images/' || p.slug || '.jpg',
                TRUE,
                NOW()
            FROM product_variant pv
            JOIN product p ON p.product_id = pv.product_id
            WHERE pv.deleted_at IS NULL
              AND p.slug IS NOT NULL
              AND NOT EXISTS (
                  SELECT 1
                  FROM image_product ip2
                  WHERE ip2.variant_id = pv.variant_id
              );
        END IF;


        -- ==========================================
        -- 6. SEED INVENTORY
        -- ==========================================
        IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inventory')
           AND EXISTS (SELECT FROM pg_tables WHERE tablename = 'warehouse')
        THEN
            INSERT INTO inventory (warehouse_id, variant_id, quantity, reserved_quantity, updated_at)
            SELECT w.warehouse_id, pv.variant_id, s.stock_qty, 0, NOW()
            FROM (
                VALUES
                    ('gundam-aerial-hg-144', 45),
                    ('dragon-ball-goku-ui', 35),
                    ('aot-levi-ackerman-captain', 28),
                    ('genshin-raiden-shogun-statue', 30),
                    ('solo-leveling-sung-jinwoo', 40),
                    ('manga-kimetsu-vol-01', 150),
                    ('manga-spy-family-vol-01', 150),
                    ('naruto-kurama-link-mode', 32),
                    ('chainsaw-man-denji-figma', 25)
            ) AS s(slug, stock_qty)
            JOIN product p ON p.slug = s.slug
            JOIN product_variant pv ON pv.product_id = p.product_id AND pv.deleted_at IS NULL
            CROSS JOIN (
                SELECT warehouse_id
                FROM warehouse
                ORDER BY created_at ASC
                LIMIT 1
            ) w
            WHERE NOT EXISTS (
                SELECT 1
                FROM inventory inv
                WHERE inv.variant_id = pv.variant_id
                  AND inv.warehouse_id = w.warehouse_id
            );
        END IF;
    END IF;
END $$;

