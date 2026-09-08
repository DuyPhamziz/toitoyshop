-- V29: Ensure all products and variants have valid, beautiful anime images
-- Fixes legacy rows pointing to placeholder.svg or having missing image_product records.

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'product') THEN
        RETURN;
    END IF;

    -- Update product table image_url if column exists
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'product'
          AND column_name = 'image_url'
    ) THEN
        UPDATE product
        SET image_url = CASE
            WHEN slug ILIKE '%spy%' OR slug ILIKE '%anya%' OR slug ILIKE '%loid%' OR slug ILIKE '%yor%' OR name ILIKE '%anya%' OR name ILIKE '%spy x family%' THEN '/images/products/spy-x-family-logo.svg'
            WHEN slug ILIKE '%demon%' OR slug ILIKE '%tanjiro%' OR slug ILIKE '%nezuko%' OR slug ILIKE '%rengoku%' OR name ILIKE '%kimetsu%' OR name ILIKE '%diệt quỷ%' OR name ILIKE '%tanjiro%' OR name ILIKE '%nezuko%' OR name ILIKE '%rengoku%' THEN '/images/products/demon-slayer-logo.svg'
            WHEN slug ILIKE '%chainsaw%' OR slug ILIKE '%denji%' OR slug ILIKE '%power%' OR slug ILIKE '%pochita%' OR name ILIKE '%chainsaw%' OR name ILIKE '%denji%' OR name ILIKE '%power%' OR name ILIKE '%pochita%' THEN '/images/products/chainsaw-man-figurine.jpg'
            WHEN slug ILIKE '%jujutsu%' OR slug ILIKE '%jjk%' OR slug ILIKE '%gojo%' OR slug ILIKE '%sukuna%' OR slug ILIKE '%yuji%' OR name ILIKE '%jujutsu%' OR name ILIKE '%gojo%' OR name ILIKE '%sukuna%' OR name ILIKE '%yuji%' THEN '/images/products/jujutsu-kaisen-logo.png'
            WHEN slug ILIKE '%piece%' OR slug ILIKE '%luffy%' OR slug ILIKE '%zoro%' OR name ILIKE '%one piece%' OR name ILIKE '%luffy%' OR name ILIKE '%zoro%' THEN '/images/products/one-piece-logo.svg'
            WHEN slug ILIKE '%naruto%' OR slug ILIKE '%sasuke%' OR slug ILIKE '%kakashi%' OR slug ILIKE '%itachi%' OR name ILIKE '%naruto%' OR name ILIKE '%sasuke%' OR name ILIKE '%kakashi%' OR name ILIKE '%itachi%' THEN '/images/products/naruto-cosplay.jpg'
            WHEN slug ILIKE '%frieren%' OR slug ILIKE '%fern%' OR name ILIKE '%frieren%' OR name ILIKE '%fern%' THEN '/images/products/frieren-logo.png'
            WHEN slug ILIKE '%blue-lock%' OR slug ILIKE '%isagi%' OR slug ILIKE '%nagi%' OR slug ILIKE '%rin%' OR name ILIKE '%blue lock%' OR name ILIKE '%isagi%' OR name ILIKE '%nagi%' OR name ILIKE '%rin%' THEN '/images/products/blue-lock-logo.svg'
            WHEN slug ILIKE '%haikyuu%' OR slug ILIKE '%hinata%' OR slug ILIKE '%kageyama%' OR slug ILIKE '%kenma%' OR name ILIKE '%haikyuu%' OR name ILIKE '%hinata%' OR name ILIKE '%kageyama%' OR name ILIKE '%kenma%' THEN '/images/products/haikyuu-logo.png'
            WHEN slug ILIKE '%oshi%' OR slug ILIKE '%hoshino%' OR name ILIKE '%oshi no ko%' OR name ILIKE '%hoshino%' THEN '/images/products/oshi-no-ko-logo.svg'
            WHEN slug ILIKE '%ghibli%' OR slug ILIKE '%totoro%' OR slug ILIKE '%kiki%' OR slug ILIKE '%no-face%' OR name ILIKE '%ghibli%' OR name ILIKE '%totoro%' OR name ILIKE '%kiki%' OR name ILIKE '%vô diện%' THEN '/images/products/studio-ghibli.jpg'
            WHEN slug ILIKE '%manga%' OR name ILIKE '%manga%' OR name ILIKE '%truyện%' THEN '/images/products/manga-one-piece-vol-108.svg'
            ELSE '/images/products/one-piece-logo.svg'
        END
        WHERE image_url IS NULL
           OR TRIM(image_url) = ''
           OR image_url ILIKE '%placeholder%';
    END IF;

    -- Update existing image_product rows that have placeholder or null/empty URLs
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
        UPDATE image_product ip
        SET url = CASE
            WHEN p.slug ILIKE '%spy%' OR p.slug ILIKE '%anya%' OR p.slug ILIKE '%loid%' OR p.slug ILIKE '%yor%' OR p.name ILIKE '%anya%' OR p.name ILIKE '%spy x family%' THEN '/images/products/spy-x-family-logo.svg'
            WHEN p.slug ILIKE '%demon%' OR p.slug ILIKE '%tanjiro%' OR p.slug ILIKE '%nezuko%' OR p.slug ILIKE '%rengoku%' OR p.name ILIKE '%kimetsu%' OR p.name ILIKE '%diệt quỷ%' OR p.name ILIKE '%tanjiro%' OR p.name ILIKE '%nezuko%' OR p.name ILIKE '%rengoku%' THEN '/images/products/demon-slayer-logo.svg'
            WHEN p.slug ILIKE '%chainsaw%' OR p.slug ILIKE '%denji%' OR p.slug ILIKE '%power%' OR p.slug ILIKE '%pochita%' OR p.name ILIKE '%chainsaw%' OR p.name ILIKE '%denji%' OR p.name ILIKE '%power%' OR p.name ILIKE '%pochita%' THEN '/images/products/chainsaw-man-figurine.jpg'
            WHEN p.slug ILIKE '%jujutsu%' OR p.slug ILIKE '%jjk%' OR p.slug ILIKE '%gojo%' OR p.slug ILIKE '%sukuna%' OR p.slug ILIKE '%yuji%' OR p.name ILIKE '%jujutsu%' OR p.name ILIKE '%gojo%' OR p.name ILIKE '%sukuna%' OR p.name ILIKE '%yuji%' THEN '/images/products/jujutsu-kaisen-logo.png'
            WHEN p.slug ILIKE '%piece%' OR p.slug ILIKE '%luffy%' OR p.slug ILIKE '%zoro%' OR p.name ILIKE '%one piece%' OR p.name ILIKE '%luffy%' OR p.name ILIKE '%zoro%' THEN '/images/products/one-piece-logo.svg'
            WHEN p.slug ILIKE '%naruto%' OR p.slug ILIKE '%sasuke%' OR p.slug ILIKE '%kakashi%' OR p.slug ILIKE '%itachi%' OR p.name ILIKE '%naruto%' OR p.name ILIKE '%sasuke%' OR p.name ILIKE '%kakashi%' OR p.name ILIKE '%itachi%' THEN '/images/products/naruto-cosplay.jpg'
            WHEN p.slug ILIKE '%frieren%' OR p.slug ILIKE '%fern%' OR p.name ILIKE '%frieren%' OR p.name ILIKE '%fern%' THEN '/images/products/frieren-logo.png'
            WHEN p.slug ILIKE '%blue-lock%' OR p.slug ILIKE '%isagi%' OR p.slug ILIKE '%nagi%' OR p.slug ILIKE '%rin%' OR p.name ILIKE '%blue lock%' OR p.name ILIKE '%isagi%' OR p.name ILIKE '%nagi%' OR p.name ILIKE '%rin%' THEN '/images/products/blue-lock-logo.svg'
            WHEN p.slug ILIKE '%haikyuu%' OR p.slug ILIKE '%hinata%' OR p.slug ILIKE '%kageyama%' OR p.slug ILIKE '%kenma%' OR p.name ILIKE '%haikyuu%' OR p.name ILIKE '%hinata%' OR p.name ILIKE '%kageyama%' OR p.name ILIKE '%kenma%' THEN '/images/products/haikyuu-logo.png'
            WHEN p.slug ILIKE '%oshi%' OR p.slug ILIKE '%hoshino%' OR p.name ILIKE '%oshi no ko%' OR p.name ILIKE '%hoshino%' THEN '/images/products/oshi-no-ko-logo.svg'
            WHEN p.slug ILIKE '%ghibli%' OR p.slug ILIKE '%totoro%' OR p.slug ILIKE '%kiki%' OR p.slug ILIKE '%no-face%' OR p.name ILIKE '%ghibli%' OR p.name ILIKE '%totoro%' OR p.name ILIKE '%kiki%' OR p.name ILIKE '%vô diện%' THEN '/images/products/studio-ghibli.jpg'
            WHEN p.slug ILIKE '%manga%' OR p.name ILIKE '%manga%' OR p.name ILIKE '%truyện%' THEN '/images/products/manga-one-piece-vol-108.svg'
            ELSE '/images/products/one-piece-logo.svg'
        END
        FROM product_variant pv
        JOIN product p ON p.product_id = pv.product_id
        WHERE ip.variant_id = pv.variant_id
          AND (ip.url IS NULL OR TRIM(ip.url) = '' OR ip.url ILIKE '%placeholder%');

        -- Insert missing image_product records for ANY variant that has NO image record at all
        INSERT INTO image_product (image_product_id, variant_id, url, is_main, created_at)
        SELECT
            gen_random_uuid(),
            pv.variant_id,
            CASE
                WHEN p.slug ILIKE '%spy%' OR p.slug ILIKE '%anya%' OR p.slug ILIKE '%loid%' OR p.slug ILIKE '%yor%' OR p.name ILIKE '%anya%' OR p.name ILIKE '%spy x family%' THEN '/images/products/spy-x-family-logo.svg'
                WHEN p.slug ILIKE '%demon%' OR p.slug ILIKE '%tanjiro%' OR p.slug ILIKE '%nezuko%' OR p.slug ILIKE '%rengoku%' OR p.name ILIKE '%kimetsu%' OR p.name ILIKE '%diệt quỷ%' OR p.name ILIKE '%tanjiro%' OR p.name ILIKE '%nezuko%' OR p.name ILIKE '%rengoku%' THEN '/images/products/demon-slayer-logo.svg'
                WHEN p.slug ILIKE '%chainsaw%' OR p.slug ILIKE '%denji%' OR p.slug ILIKE '%power%' OR p.slug ILIKE '%pochita%' OR p.name ILIKE '%chainsaw%' OR p.name ILIKE '%denji%' OR p.name ILIKE '%power%' OR p.name ILIKE '%pochita%' THEN '/images/products/chainsaw-man-figurine.jpg'
                WHEN p.slug ILIKE '%jujutsu%' OR p.slug ILIKE '%jjk%' OR p.slug ILIKE '%gojo%' OR p.slug ILIKE '%sukuna%' OR p.slug ILIKE '%yuji%' OR p.name ILIKE '%jujutsu%' OR p.name ILIKE '%gojo%' OR p.name ILIKE '%sukuna%' OR p.name ILIKE '%yuji%' THEN '/images/products/jujutsu-kaisen-logo.png'
                WHEN p.slug ILIKE '%piece%' OR p.slug ILIKE '%luffy%' OR p.slug ILIKE '%zoro%' OR p.name ILIKE '%one piece%' OR p.name ILIKE '%luffy%' OR p.name ILIKE '%zoro%' THEN '/images/products/one-piece-logo.svg'
                WHEN p.slug ILIKE '%naruto%' OR p.slug ILIKE '%sasuke%' OR p.slug ILIKE '%kakashi%' OR p.slug ILIKE '%itachi%' OR p.name ILIKE '%naruto%' OR p.name ILIKE '%sasuke%' OR p.name ILIKE '%kakashi%' OR p.name ILIKE '%itachi%' THEN '/images/products/naruto-cosplay.jpg'
                WHEN p.slug ILIKE '%frieren%' OR p.slug ILIKE '%fern%' OR p.name ILIKE '%frieren%' OR p.name ILIKE '%fern%' THEN '/images/products/frieren-logo.png'
                WHEN p.slug ILIKE '%blue-lock%' OR p.slug ILIKE '%isagi%' OR p.slug ILIKE '%nagi%' OR p.slug ILIKE '%rin%' OR p.name ILIKE '%blue lock%' OR p.name ILIKE '%isagi%' OR p.name ILIKE '%nagi%' OR p.name ILIKE '%rin%' THEN '/images/products/blue-lock-logo.svg'
                WHEN p.slug ILIKE '%haikyuu%' OR p.slug ILIKE '%hinata%' OR p.slug ILIKE '%kageyama%' OR p.slug ILIKE '%kenma%' OR p.name ILIKE '%haikyuu%' OR p.name ILIKE '%hinata%' OR p.name ILIKE '%kageyama%' OR p.name ILIKE '%kenma%' THEN '/images/products/haikyuu-logo.png'
                WHEN p.slug ILIKE '%oshi%' OR p.slug ILIKE '%hoshino%' OR p.name ILIKE '%oshi no ko%' OR p.name ILIKE '%hoshino%' THEN '/images/products/oshi-no-ko-logo.svg'
                WHEN p.slug ILIKE '%ghibli%' OR p.slug ILIKE '%totoro%' OR p.slug ILIKE '%kiki%' OR p.slug ILIKE '%no-face%' OR p.name ILIKE '%ghibli%' OR p.name ILIKE '%totoro%' OR p.name ILIKE '%kiki%' OR p.name ILIKE '%vô diện%' THEN '/images/products/studio-ghibli.jpg'
                WHEN p.slug ILIKE '%manga%' OR p.name ILIKE '%manga%' OR p.name ILIKE '%truyện%' THEN '/images/products/manga-one-piece-vol-108.svg'
                ELSE '/images/products/one-piece-logo.svg'
            END,
            TRUE,
            NOW()
        FROM product_variant pv
        JOIN product p ON p.product_id = pv.product_id
        WHERE pv.deleted_at IS NULL
          AND NOT EXISTS (
              SELECT 1
              FROM image_product ip
              WHERE ip.variant_id = pv.variant_id
          );
    END IF;
END $$;
