package com.example.inventory;

import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.InventoryId;
import com.example.inventory.entity.Warehouse;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.WarehouseRepository;
import com.example.inventory.service.InventoryStockServiceImpl;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductVariantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryStockServiceTest {

    @Mock
    private InventoryRepository inventoryRepository;
    @Mock
    private WarehouseRepository warehouseRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;

    @InjectMocks
    private InventoryStockServiceImpl inventoryStockService;

    private UUID variantId;
    private UUID warehouseId;
    private ProductVariant variant;
    private Warehouse warehouse;
    private Inventory inventory;

    @BeforeEach
    void setUp() {
        variantId = UUID.randomUUID();
        warehouseId = UUID.randomUUID();

        variant = ProductVariant.builder()
                .id(variantId)
                .product(Product.builder().name("HG Gundam Aerial").build())
                .build();

        warehouse = Warehouse.builder()
                .id(warehouseId)
                .name("Kho Tong TP.HCM")
                .build();

        inventory = Inventory.builder()
                .id(new InventoryId(warehouseId, variantId))
                .warehouse(warehouse)
                .variant(variant)
                .quantity(10)
                .reservedQuantity(0)
                .build();
    }

    @Test
    void tcInv01_reserveStock_success() {
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryRepository.sumQuantityByVariantId(variantId)).thenReturn(10);
        when(inventoryRepository.findByVariantIdForUpdate(variantId)).thenReturn(new ArrayList<>(List.of(inventory)));
        when(inventoryRepository.save(any(Inventory.class))).thenAnswer(inv -> inv.getArgument(0));

        inventoryStockService.reserveStock(variantId, 3);

        assertEquals(3, inventory.getReservedQuantity());
        assertEquals(10, inventory.getQuantity());
        verify(productVariantRepository).save(variant);
    }

    @Test
    void tcInv02_reserveStock_insufficient_shouldThrowException() {
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryRepository.sumQuantityByVariantId(variantId)).thenReturn(2);

        IllegalStateException ex = assertThrows(IllegalStateException.class, () ->
                inventoryStockService.reserveStock(variantId, 5)
        );

        assertTrue(ex.getMessage().contains("Insufficient inventory"));
        verify(inventoryRepository, never()).findByVariantIdForUpdate(any());
    }

    @Test
    void tcInv03_commitReservedStock_success() {
        inventory.setReservedQuantity(3);
        inventory.setQuantity(10);

        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryRepository.findByVariantIdForUpdate(variantId)).thenReturn(new ArrayList<>(List.of(inventory)));
        when(inventoryRepository.save(any(Inventory.class))).thenAnswer(inv -> inv.getArgument(0));

        inventoryStockService.commitReservedStock(variantId, 3);

        assertEquals(0, inventory.getReservedQuantity());
        assertEquals(7, inventory.getQuantity());
        verify(productVariantRepository).save(variant);
    }

    @Test
    void tcInv04_releaseReservedStock_success() {
        inventory.setReservedQuantity(5);
        inventory.setQuantity(10);

        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryRepository.findByVariantIdForUpdate(variantId)).thenReturn(new ArrayList<>(List.of(inventory)));
        when(inventoryRepository.save(any(Inventory.class))).thenAnswer(inv -> inv.getArgument(0));

        inventoryStockService.releaseReservedStock(variantId, 2);

        assertEquals(3, inventory.getReservedQuantity());
        assertEquals(10, inventory.getQuantity());
        verify(productVariantRepository).save(variant);
    }

    @Test
    void tcInv05_increaseStock_success() {
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(warehouseRepository.findById(warehouseId)).thenReturn(Optional.of(warehouse));
        when(inventoryRepository.findById(any())).thenReturn(Optional.of(inventory));
        when(inventoryRepository.save(any(Inventory.class))).thenAnswer(inv -> inv.getArgument(0));

        inventoryStockService.increaseStock(variantId, 5, warehouseId);

        assertEquals(15, inventory.getQuantity());
        verify(productVariantRepository).save(variant);
    }

    @Test
    void tcInv06_decreaseStock_insufficient_shouldThrowException() {
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(inventoryRepository.sumQuantityByVariantId(variantId)).thenReturn(4);

        IllegalStateException ex = assertThrows(IllegalStateException.class, () ->
                inventoryStockService.decreaseStock(variantId, 10)
        );

        assertTrue(ex.getMessage().contains("Insufficient inventory"));
        verify(inventoryRepository, never()).findByVariantIdForUpdate(any());
    }
}
