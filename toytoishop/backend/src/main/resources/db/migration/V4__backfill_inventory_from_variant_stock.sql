INSERT INTO warehouse (warehouse_id, name)
SELECT gen_random_uuid(), 'Default Warehouse'
WHERE NOT EXISTS (
    SELECT 1 FROM warehouse WHERE LOWER(name) = 'default warehouse'
);

INSERT INTO inventory (warehouse_id, variant_id, quantity)
SELECT w.warehouse_id, pv.variant_id, GREATEST(COALESCE(pv.stock_quantity, 0), 0)
FROM product_variant pv
CROSS JOIN (
    SELECT warehouse_id
    FROM warehouse
    WHERE LOWER(name) = 'default warehouse'
    ORDER BY warehouse_id
    LIMIT 1
) w
WHERE NOT EXISTS (
    SELECT 1
    FROM inventory i
    WHERE i.variant_id = pv.variant_id
);

UPDATE product_variant pv
SET stock_quantity = COALESCE((
    SELECT SUM(i.quantity)
    FROM inventory i
    WHERE i.variant_id = pv.variant_id
), 0);
