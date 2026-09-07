package com.example.staff;

import com.example.product.dto.UpsertVariantRequest;
import com.example.product.dto.VariantResponse;
import com.example.product.entity.Product;
import com.example.product.entity.ProductImage;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.service.ProductVariantServiceImpl;
import com.example.inventory.service.InventoryStockService;
import com.example.order.repository.OrderItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StaffProductVariantFlowTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;
    @Mock
    private ProductImageRepository productImageRepository;
    @Mock
    private InventoryStockService inventoryStockService;
    @Mock
    private OrderItemRepository orderItemRepository;

    @InjectMocks
    private ProductVariantServiceImpl productVariantService;

    private UUID productId;
    private Product product;

    @BeforeEach
    void setUp() {
        productId = UUID.randomUUID();
        product = Product.builder().id(productId).name("Toy Car").isActive(true).build();
    }

    @Test
    void tcNv01_manageProduct_createProductVariant_shouldReturnPriceImageAttributes() {
        UUID variantId = UUID.randomUUID();

        UpsertVariantRequest request = new UpsertVariantRequest();
        request.setSku("TOY-CAR-RED-M");
        request.setColor("Red");
        request.setSize("M");
        request.setVersion("2026");
        request.setPrice(BigDecimal.valueOf(200000));
        request.setSalePrice(BigDecimal.valueOf(180000));
        request.setStockQuantity(12);
        request.setImageUrls(List.of("https://cdn/img-1.jpg", "https://cdn/img-2.jpg"));

        ProductVariant savedVariant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .sku(request.getSku())
                .color(request.getColor())
                .size(request.getSize())
                .version(request.getVersion())
                .price(request.getPrice())
                .salePrice(request.getSalePrice())
                .isActive(true)
                .build();

        when(productVariantRepository.existsBySkuIgnoreCaseAndDeletedAtIsNull("TOY-CAR-RED-M")).thenReturn(false);
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productVariantRepository.save(any(ProductVariant.class))).thenReturn(savedVariant);
        doNothing().when(inventoryStockService).setStock(variantId, 12);
        doNothing().when(productImageRepository).deleteByVariantId(variantId);
        when(productImageRepository.save(any(ProductImage.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(inventoryStockService.getAvailableStock(variantId)).thenReturn(12);
        when(productImageRepository.findByVariantIdOrderByIsMainDescCreatedAtAsc(variantId)).thenReturn(List.of(
                ProductImage.builder().variant(savedVariant).url("https://cdn/img-1.jpg").isMain(true).build(),
                ProductImage.builder().variant(savedVariant).url("https://cdn/img-2.jpg").isMain(false).build()
        ));

        VariantResponse response = productVariantService.createVariant(productId.toString(), request);

        assertEquals("TOY-CAR-RED-M", response.getSku());
        assertEquals(BigDecimal.valueOf(200000), response.getPrice());
        assertEquals(BigDecimal.valueOf(180000), response.getSalePrice());
        assertEquals("https://cdn/img-1.jpg", response.getImageUrl());
        assertEquals("Red", response.getColor());
        assertEquals("M", response.getSize());
        assertEquals("2026", response.getVersion());
        assertEquals(12, response.getStockQuantity());
    }
}
