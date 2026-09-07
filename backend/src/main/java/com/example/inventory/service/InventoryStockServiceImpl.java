package com.example.inventory.service;

import com.example.exception.ResourceNotFoundException;
import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.InventoryId;
import com.example.inventory.entity.Warehouse;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.WarehouseRepository;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class InventoryStockServiceImpl implements InventoryStockService {

    private final InventoryRepository inventoryRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductVariantRepository productVariantRepository;

    @Override
    @Transactional(readOnly = true)
    public int getAvailableStock(UUID variantId) {
        Integer total = inventoryRepository.sumQuantityByVariantId(variantId);
        return total == null ? 0 : Math.max(total, 0);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, Integer> getAvailableStocks(List<UUID> variantIds) {
        if (variantIds == null || variantIds.isEmpty()) return Map.of();
        return inventoryRepository.findByVariantIds(variantIds).stream()
                .collect(Collectors.groupingBy(
                        inv -> inv.getId().getVariantId(),
                        Collectors.reducing(
                                0,
                                inv -> Math.max(0, safeQuantity(inv) - safeReserved(inv)),
                                Integer::sum
                        )
                ));
    }

    @Override
    public void reserveStock(UUID variantId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        ProductVariant variant = findVariantOrThrow(variantId);
        ensureInStock(variantId, quantity);

        int remaining = quantity;
        List<Inventory> rows = inventoryRepository.findByVariantIdForUpdate(variantId);
        rows.sort(Comparator.comparing(this::availableQuantity).reversed());

        for (Inventory row : rows) {
            if (remaining <= 0) {
                break;
            }
            int available = availableQuantity(row);
            if (available <= 0) {
                continue;
            }
            int reserved = Math.min(available, remaining);
            row.setReservedQuantity(safeReserved(row) + reserved);
            row.setUpdatedAt(OffsetDateTime.now());
            inventoryRepository.save(row);
            remaining -= reserved;
        }

        if (remaining > 0) {
            throw new IllegalStateException("Unable to reserve enough inventory for variant " + variantId);
        }

        syncVariantStock(variant);
    }

    @Override
    public void commitReservedStock(UUID variantId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        ProductVariant variant = findVariantOrThrow(variantId);
        int remaining = quantity;
        List<Inventory> rows = inventoryRepository.findByVariantIdForUpdate(variantId);
        rows.sort(Comparator.comparing(this::safeReserved).reversed());

        for (Inventory row : rows) {
            if (remaining <= 0) {
                break;
            }
            int reserved = safeReserved(row);
            if (reserved <= 0) {
                continue;
            }
            int used = Math.min(reserved, remaining);
            row.setReservedQuantity(reserved - used);
            row.setQuantity(Math.max(0, safeQuantity(row) - used));
            row.setUpdatedAt(OffsetDateTime.now());
            inventoryRepository.save(row);
            remaining -= used;
        }

        if (remaining > 0) {
            throw new IllegalStateException("Reserved inventory is inconsistent for variant " + variantId);
        }

        syncVariantStock(variant);
    }

    @Override
    @Transactional
    public void increaseStock(UUID variantId, int quantity, UUID warehouseId) {
        if (quantity <= 0) {
            return;
        }

        ProductVariant variant = findVariantOrThrow(variantId);
        Warehouse warehouse = resolveWarehouse(warehouseId);
        Inventory inventory = findOrCreateInventory(warehouse, variant);
        inventory.setQuantity(safeQuantity(inventory) + quantity);
        inventory.setUpdatedAt(OffsetDateTime.now());
        inventoryRepository.save(inventory);
        syncVariantStock(variant);
    }

    @Override
    @Transactional
    public void decreaseStock(UUID variantId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        ProductVariant variant = findVariantOrThrow(variantId);
        ensureInStock(variantId, quantity);

        int remaining = quantity;
        List<Inventory> rows = inventoryRepository.findByVariantIdForUpdate(variantId);
        rows.sort(Comparator.comparing(this::availableQuantity).reversed());

        for (Inventory row : rows) {
            if (remaining <= 0) {
                break;
            }
            int current = availableQuantity(row);
            if (current <= 0) {
                continue;
            }
            int used = Math.min(current, remaining);
            row.setQuantity(Math.max(0, safeQuantity(row) - used));
            row.setUpdatedAt(OffsetDateTime.now());
            inventoryRepository.save(row);
            remaining -= used;
        }

        syncVariantStock(variant);
    }

    @Override
    @Transactional
    public void setStock(UUID variantId, int targetQuantity) {
        if (targetQuantity < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }

        int current = getAvailableStock(variantId);
        int delta = targetQuantity - current;
        if (delta > 0) {
            increaseStock(variantId, delta, null);
        } else if (delta < 0) {
            decreaseStock(variantId, -delta);
        }
    }

    @Override
    public void ensureInStock(UUID variantId, int requestedQuantity) {
        if (requestedQuantity <= 0) {
            return;
        }
        int available = getAvailableStock(variantId);
        if (available < requestedQuantity) {
            throw new IllegalStateException("Insufficient inventory for variant " + variantId + ". Available=" + available + ", requested=" + requestedQuantity);
        }
    }

    private ProductVariant findVariantOrThrow(UUID variantId) {
        return productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", variantId.toString()));
    }

    private Warehouse resolveWarehouse(UUID warehouseId) {
        if (warehouseId != null) {
            return warehouseRepository.findById(warehouseId)
                    .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", warehouseId.toString()));
        }

        return warehouseRepository.findAll().stream()
                .findFirst()
                .orElseGet(() -> warehouseRepository.save(Warehouse.builder().name("Default Warehouse").build()));
    }

    private Inventory findOrCreateInventory(Warehouse warehouse, ProductVariant variant) {
        InventoryId id = new InventoryId(warehouse.getId(), variant.getId());
        return inventoryRepository.findById(id)
                .orElseGet(() -> {
                    Inventory newInventory = Inventory.builder()
                            .id(id)
                            .warehouse(warehouse)
                            .variant(variant)
                            .quantity(0)
                            .reservedQuantity(0)
                            .updatedAt(OffsetDateTime.now())
                            .build();
                    return inventoryRepository.save(newInventory);
                });
    }

    private void syncVariantStock(ProductVariant variant) {
        productVariantRepository.save(variant);
    }

    private int safeQuantity(Inventory inventory) {
        return inventory.getQuantity() == null ? 0 : inventory.getQuantity();
    }

    private int safeReserved(Inventory inventory) {
        return inventory.getReservedQuantity() == null ? 0 : inventory.getReservedQuantity();
    }

    private int availableQuantity(Inventory inventory) {
        return Math.max(0, safeQuantity(inventory) - safeReserved(inventory));
    }

    @Override
    public void releaseReservedStock(UUID variantId, int quantity) {
        if (quantity <= 0) {
            return;
        }

        ProductVariant variant = findVariantOrThrow(variantId);
        int remaining = quantity;
        List<Inventory> rows = inventoryRepository.findByVariantIdForUpdate(variantId);
        rows.sort(Comparator.comparing(this::safeReserved).reversed());

        for (Inventory row : rows) {
            if (remaining <= 0) break;
            int reserved = safeReserved(row);
            if (reserved <= 0) continue;
            int toRelease = Math.min(reserved, remaining);
            row.setReservedQuantity(reserved - toRelease);
            row.setUpdatedAt(OffsetDateTime.now());
            inventoryRepository.save(row);
            remaining -= toRelease;
        }

        syncVariantStock(variant);
    }
}
