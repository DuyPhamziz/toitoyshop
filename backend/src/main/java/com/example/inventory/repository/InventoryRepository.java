package com.example.inventory.repository;

import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.InventoryId;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface InventoryRepository extends JpaRepository<Inventory, InventoryId> {

    List<Inventory> findByWarehouseId(UUID warehouseId);

    List<Inventory> findByVariantId(UUID variantId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Inventory i WHERE i.variant.id = :variantId")
    List<Inventory> findByVariantIdForUpdate(@Param("variantId") UUID variantId);

    @Query("SELECT COALESCE(SUM(i.quantity - COALESCE(i.reservedQuantity, 0)), 0) FROM Inventory i WHERE i.variant.id = :variantId")
    Integer sumQuantityByVariantId(@Param("variantId") UUID variantId);

    /**
     * Batch: lấy tất cả inventory rows cho nhiều variantIds.
     * Dùng để hydrate stock cho nhiều VariantResponse trong 1 query (N+1 elimination).
     */
    @Query("SELECT i FROM Inventory i WHERE i.variant.id IN :variantIds")
    List<Inventory> findByVariantIds(@Param("variantIds") List<UUID> variantIds);
}

