-- V23: Seed sample banners for homepage
-- Hero banners: 3 full-width slides
-- Section banners: 2 horizontal strips
-- Grid banners: 2 promotional cards

INSERT INTO banners (b_id, b_title, b_subtitle, b_description, b_image_url, b_link_url, b_cta_text, b_cta_link, b_position, b_status, b_priority, b_created_at)
VALUES
  (
    gen_random_uuid(),
    'Summer Sale – Giảm đến 50%',
    'Ưu đãi mùa hè',
    'Chương trình khuyến mãi mùa hè 2026. Hàng ngàn sản phẩm anime chính hãng giảm giá sốc. Nhanh tay để nhận ưu đãi tốt nhất!',
    'https://images.unsplash.com/photo-1608889476561-6242cfdbf622?w=1600&q=80',
    '/products',
    'Mua ngay',
    '/products',
    'hero',
    'active',
    100,
    NOW()
  ),
  (
    gen_random_uuid(),
    'Pokémon Squad – Yêu từng centimet',
    'Hot nhất tuần',
    'Bộ sưu tập Pokémon mới về. Áo thun, móc khóa, figure – tất cả đều có mặt tại ToyToi. Đặt hàng ngay hôm nay!',
    'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=1600&q=80',
    '/products?category=pokemon',
    'Xem ngay',
    '/products?category=pokemon',
    'hero',
    'active',
    90,
    NOW()
  ),
  (
    gen_random_uuid(),
    'One Piece Collection – The Grand Line beckons',
    'Mùa mới đã về',
    'Cập nhật bộ sưu tập One Piece mới nhất. Từ figure Luffy đến gear 5 – tất cả đều có tại ToyToi.',
    'https://images.unsplash.com/photo-1601850494422-3cf14624b0b3?w=1600&q=80',
    '/products?category=one-piece',
    'Khám phá ngay',
    '/products?category=one-piece',
    'hero',
    'active',
    80,
    NOW()
  ),
  -- Section banners
  (
    gen_random_uuid(),
    'Nendoroid – Nhỏ nhưng đầy cá tính',
    NULL,
    'Búp bê Nendoroid chính hãng từ Nhật Bản. Đủ các fandom: Genshin, JJK, Demon Slayer...',
    'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=1200&q=80',
    '/products?category=nendoroid',
    'Mua Nendoroid',
    '/products?category=nendoroid',
    'section',
    'active',
    70,
    NOW()
  ),
  (
    gen_random_uuid(),
    'Figure cao cấp – Trưng bày sang trọng',
    NULL,
    'Figure 1/7, 1/8 từ các thương hiệu Alter, GSC, Aniplex. Hoàn thiện sắc nét, base đẹp.',
    'https://images.unsplash.com/photo-1560169577-c87ae1e5b9aa?w=1200&q=80',
    '/products?category=figure',
    'Xem collection',
    '/products?category=figure',
    'section',
    'active',
    60,
    NOW()
  ),
  -- Grid banners
  (
    gen_random_uuid(),
    'Freeship đơn từ 500K',
    'Miễn phí vận chuyển',
    NULL,
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
    '/products',
    'Xem sản phẩm',
    '/products',
    'grid',
    'active',
    50,
    NOW()
  ),
  (
    gen_random_uuid(),
    'Combo quà tặng – Tiết kiệm đến 30%',
    'Gift set',
    NULL,
    'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=800&q=80',
    '/products?tag=combo',
    'Khám phá',
    '/products?tag=combo',
    'grid',
    'active',
    40,
    NOW()
  );
