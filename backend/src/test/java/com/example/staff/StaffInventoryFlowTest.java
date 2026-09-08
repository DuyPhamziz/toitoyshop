package com.example.staff;

import com.example.inventory.dto.CreateReceiptItemRequest;
import com.example.inventory.dto.CreateReceiptRequest;
import com.example.inventory.dto.ReceiptResponse;
import com.example.inventory.entity.Supplier;
import com.example.inventory.entity.StockEntry;
import com.example.inventory.repository.EntryDetailRepository;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.StockEntryRepository;
import com.example.inventory.repository.SupplierRepository;
import com.example.inventory.repository.WarehouseRepository;
import com.example.inventory.service.InventoryManagementServiceImpl;
import com.example.inventory.service.InventoryStockService;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.user.repository.UserAddressRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StaffInventoryFlowTest {

    @Mock
    private SupplierRepository supplierRepository;
    @Mock
    private UserAddressRepository userAddressRepository;
    @Mock
    private StockEntryRepository stockEntryRepository;
    @Mock
    private EntryDetailRepository entryDetailRepository;
    @Mock
    private InventoryRepository inventoryRepository;
    @Mock
    private WarehouseRepository warehouseRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;
    @Mock
    private InventoryStockService inventoryStockService;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private InventoryManagementServiceImpl inventoryService;

    @Test
    void tcNv02_createReceipt_shouldIncreaseInventoryCorrectly() {
        UUID supplierId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();
        UUID receiptId = UUID.randomUUID();

        Supplier supplier = Supplier.builder().id(supplierId).name("Supplier A").build();
        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .product(Product.builder().id(UUID.randomUUID()).name("Toy").build())
                .build();

        CreateReceiptItemRequest item = new CreateReceiptItemRequest();
        item.setVariantId(variantId.toString());
        item.setQuantity(5);
        item.setUnitPrice(BigDecimal.valueOf(100000));

        CreateReceiptRequest request = new CreateReceiptRequest();
        request.setSupplierId(supplierId.toString());
        request.setDate(OffsetDateTime.now().toString());
        request.setItems(List.of(item));

        when(supplierRepository.findById(supplierId)).thenReturn(Optional.of(supplier));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(stockEntryRepository.save(any(StockEntry.class))).thenAnswer(invocation -> {
            StockEntry entry = invocation.getArgument(0);
            if (entry.getId() == null) {
                entry.setId(receiptId);
            }
            return entry;
        });
        doNothing().when(inventoryStockService).increaseStock(variantId, 5, null);

        ReceiptResponse response = inventoryService.createReceipt(request);

        assertEquals(receiptId.toString(), response.getId());
        assertEquals(1, response.getItems().size());
        assertEquals(BigDecimal.valueOf(500000), response.getTotalAmount());
    }
}
