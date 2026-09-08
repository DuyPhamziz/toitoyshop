package com.example.inventory.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface InventoryStockService {

    int getAvailableStock(UUID variantId);

    /**
     * Batch: lấy stock quantity cho nhiều variantIds trong 1 query.
     * @return Map&lt;variantId, availableStock&gt;
     */
    Map<UUID, Integer> getAvailableStocks(List<UUID> variantIds);

    void reserveStock(UUID variantId, int quantity);

    void commitReservedStock(UUID variantId, int quantity);

    void increaseStock(UUID variantId, int quantity, UUID warehouseId);

    void decreaseStock(UUID variantId, int quantity);

    void setStock(UUID variantId, int targetQuantity);

    void ensureInStock(UUID variantId, int requestedQuantity);

    void releaseReservedStock(UUID variantId, int quantity);
}
