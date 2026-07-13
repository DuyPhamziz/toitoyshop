-- Replace broken premium image paths (404) with a stable frontend placeholder.
-- Applies to both product.image_url and variant image_product.url.

DO $$
BEGIN
   IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_name = 'product'
        AND column_name = 'image_url'
   ) THEN
      UPDATE product
      SET image_url = '/images/placeholder.svg'
      WHERE image_url ILIKE '/api/products/images/premium-%-main.jpg'
         OR image_url ILIKE 'api/products/images/premium-%-main.jpg'
         OR image_url ILIKE '%/products/images/premium-%-main.jpg';
   END IF;
END $$;

DO $$
BEGIN
   IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'image_product') THEN
      UPDATE image_product
      SET url = '/images/placeholder.svg'
      WHERE url ILIKE '/api/products/images/premium-%-main.jpg'
         OR url ILIKE 'api/products/images/premium-%-main.jpg'
         OR url ILIKE '%/products/images/premium-%-main.jpg';
   END IF;
END $$;
