package com.example.product.service;

import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.inventory.service.InventoryStockService;
import com.example.product.dto.ProductResponse;
import com.example.product.dto.UpsertVariantRequest;
import com.example.product.dto.VariantResponse;
import com.example.product.entity.ProductImage;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.order.repository.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductVariantServiceImpl implements ProductVariantService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;
    private final InventoryStockService inventoryStockService;
    private final OrderItemRepository orderItemRepository;

    @Override
    @PreAuthorize("hasRole('STAFF')")
    public ProductResponse updateVariantStock(String variantId, Integer stockQuantity) {
        ProductVariant variant = productVariantRepository.findById(UUID.fromString(variantId))
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", variantId));

        inventoryStockService.setStock(variant.getId(), stockQuantity);
        ProductVariant saved = productVariantRepository.findById(variant.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", variantId));
        Product product = saved.getProduct();
        int totalStock = resolveTotalProductStock(product.getId());

        return ProductResponse.builder()
                .id(product.getId().toString())
                .defaultVariantId(saved.getId().toString())
                .name(product.getName())
                .description(product.getDescription())
            .stockQuantity(totalStock)
                .salePrice(saved.getSalePrice())
                .price(saved.getPrice())
                .currentPrice(saved.getPrice())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('STAFF')")
    public List<VariantResponse> getVariantsByProductId(String productId) {
        UUID productUuid = UUID.fromString(productId);
        return buildVariantResponses(
                productVariantRepository.findByProductIdAndDeletedAtIsNullOrderByCreatedAtDesc(productUuid)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<VariantResponse> getPublicVariantsByProductId(String productId) {
        UUID productUuid = UUID.fromString(productId);
        List<ProductVariant> activeVariants = productVariantRepository
                .findByProductIdAndDeletedAtIsNullOrderByCreatedAtDesc(productUuid).stream()
                .filter(variant -> Boolean.TRUE.equals(variant.getIsActive()))
                .collect(Collectors.toList());
        return buildVariantResponses(activeVariants);
    }

    @Override
    @PreAuthorize("hasRole('STAFF')")
    public VariantResponse createVariant(String productId, UpsertVariantRequest request) {
        validateSkuForCreate(request.getSku());
        Product product = productRepository.findById(UUID.fromString(productId))
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .color(blankToNull(request.getColor()))
                .size(blankToNull(request.getSize()))
                .version(blankToNull(request.getVersion()))
                .sku(request.getSku().trim())
                .price(nullSafe(request.getPrice()))
            .salePrice(normalizeSalePrice(request.getSalePrice()))
                .isActive(request.getIsActive() == null || request.getIsActive())
                .build();

        ProductVariant saved = productVariantRepository.save(variant);
        // Ensure at least 1 stock so variant shows in public listing
        int stockToSet = request.getStockQuantity() == null || request.getStockQuantity() <= 0 ? 1 : request.getStockQuantity();
        inventoryStockService.setStock(saved.getId(), stockToSet);
        syncVariantImages(saved, request.getImageUrls(), request.getImageUrl());
        return mapToVariantResponseSingle(saved);
    }

    @Override
    @PreAuthorize("hasRole('STAFF')")
    public VariantResponse updateVariant(String variantId, UpsertVariantRequest request) {
        ProductVariant variant = productVariantRepository.findById(UUID.fromString(variantId))
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", variantId));

        validateSkuForUpdate(request.getSku(), variant.getId());

        variant.setColor(blankToNull(request.getColor()));
        variant.setSize(blankToNull(request.getSize()));
        variant.setVersion(blankToNull(request.getVersion()));
        variant.setSku(request.getSku().trim());
        variant.setPrice(nullSafe(request.getPrice()));
        variant.setSalePrice(normalizeSalePrice(request.getSalePrice()));
        variant.setIsActive(request.getIsActive() == null || request.getIsActive());
        variant.setUpdatedAt(OffsetDateTime.now());

        ProductVariant saved = productVariantRepository.save(variant);
        if (request.getStockQuantity() != null) {
            // Ensure at least 1 stock so variant shows in public listing
            int stockToSet = request.getStockQuantity() <= 0 ? 1 : request.getStockQuantity();
            inventoryStockService.setStock(saved.getId(), stockToSet);
        }
        syncVariantImages(saved, request.getImageUrls(), request.getImageUrl());
        return mapToVariantResponseSingle(saved);
    }

    @Override
    @PreAuthorize("hasRole('STAFF')")
    public void deleteVariant(String variantId) {
        ProductVariant variant = productVariantRepository.findById(UUID.fromString(variantId))
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", variantId));

        // GUARD: Do NOT soft-delete a variant that has been included in any order.
        if (orderItemRepository.existsByVariantId(variant.getId())) {
            String label = formatVariantLabel(variant);
            String message = "Không thể xóa biến thể " + label
                    + " vì biến thể này đã được bán. Vui lòng ngừng bán (deactivate) biến thể này thay vì xóa.";
            throw new BusinessException("VARIANT_HAS_BEEN_SOLD", message);
        }

        inventoryStockService.setStock(variant.getId(), 0);
        variant.setIsActive(false);
        variant.setDeletedAt(OffsetDateTime.now());
        productVariantRepository.save(variant);
    }

    // ─── Batch mapping — eliminates N+1 queries ────────────────────────────────

    /**
     * Build list of VariantResponse for multiple variants in O(1) DB queries.
     * Uses 2 batch queries: one for stock, one for images.
     */
    private List<VariantResponse> buildVariantResponses(List<ProductVariant> variants) {
        if (variants.isEmpty()) return List.of();

        List<UUID> variantIds = variants.stream()
                .map(ProductVariant::getId)
                .collect(Collectors.toList());

        // Batch fetch stock + images (2 queries total, regardless of list size)
        Map<UUID, Integer> stockMap = inventoryStockService.getAvailableStocks(variantIds);
        Map<UUID, List<String>> imageMap = buildImageMap(variantIds);

        return variants.stream()
                .map(v -> toVariantResponse(v, stockMap, imageMap))
                .collect(Collectors.toList());
    }

    private VariantResponse mapToVariantResponseSingle(ProductVariant variant) {
        int stock = inventoryStockService.getAvailableStock(variant.getId());
        List<String> images = resolveImageUrls(variant.getId());
        return toVariantResponse(variant, Map.of(variant.getId(), stock), Map.of(variant.getId(), images));
    }

    private VariantResponse toVariantResponse(ProductVariant variant,
                                               Map<UUID, Integer> stockMap,
                                               Map<UUID, List<String>> imageMap) {
        List<String> images = imageMap.getOrDefault(variant.getId(), List.of());
        String primaryImage = images.stream()
                .filter(url -> url != null && !url.isBlank())
                .findFirst()
                .orElse(null);

        return VariantResponse.builder()
                .id(variant.getId().toString())
                .productId(variant.getProduct().getId().toString())
                .sku(variant.getSku())
                .color(variant.getColor())
                .size(variant.getSize())
                .version(variant.getVersion())
                .price(variant.getPrice())
                .salePrice(variant.getSalePrice())
                .stockQuantity(stockMap.getOrDefault(variant.getId(), 0))
                .isActive(variant.getIsActive())
                .imageUrl(primaryImage)
                .imageUrls(images)
                .createdAt(variant.getCreatedAt() != null ? variant.getCreatedAt().toString() : null)
                .build();
    }

    private int resolveTotalProductStock(UUID productId) {
        List<ProductVariant> variants = productVariantRepository
                .findByProductIdAndDeletedAtIsNullOrderByCreatedAtDesc(productId).stream()
                .filter(variant -> Boolean.TRUE.equals(variant.getIsActive()))
                .collect(Collectors.toList());
        if (variants.isEmpty()) return 0;

        Map<UUID, Integer> stockMap = inventoryStockService.getAvailableStocks(
                variants.stream().map(ProductVariant::getId).collect(Collectors.toList())
        );
        return stockMap.values().stream().mapToInt(Integer::intValue).sum();
    }

    /**
     * Batch fetch images for all variantIds in 1 query.
     * Returns Map&lt;variantId, [url1, url2, ...]&gt; sorted by isMain DESC.
     */
    private Map<UUID, List<String>> buildImageMap(List<UUID> variantIds) {
        if (variantIds.isEmpty()) return Map.of();
        List<ProductImage> allImages = productImageRepository
                .findByVariantIdsOrderByIsMainDescCreatedAtAsc(variantIds);

        return allImages.stream()
                .collect(Collectors.groupingBy(
                        img -> img.getVariant().getId(),
                        Collectors.mapping(ProductImage::getUrl,
                                Collectors.toList())
                ));
    }

    private List<String> resolveImageUrls(UUID variantId) {
        return productImageRepository
                .findByVariantIdOrderByIsMainDescCreatedAtAsc(variantId).stream()
                .map(ProductImage::getUrl)
                .filter(url -> url != null && !url.isBlank())
                .collect(Collectors.toList());
    }

    private void syncVariantImages(ProductVariant variant, List<String> imageUrls, String fallbackImageUrl) {
        List<String> normalized = new ArrayList<>();
        if (imageUrls != null) {
            normalized.addAll(imageUrls.stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(url -> !url.isBlank())
                    .distinct()
                    .collect(Collectors.toList()));
        }
        if (normalized.isEmpty() && fallbackImageUrl != null && !fallbackImageUrl.isBlank()) {
            normalized.add(fallbackImageUrl.trim());
        }
        if (normalized.isEmpty()) {
            return;
        }

        productImageRepository.deleteByVariantId(variant.getId());
        for (int i = 0; i < normalized.size(); i++) {
            productImageRepository.save(ProductImage.builder()
                    .variant(variant)
                    .url(normalized.get(i))
                    .isMain(i == 0)
                    .build());
        }
    }

    private void validateSkuForCreate(String sku) {
        if (sku == null || sku.isBlank()) {
            throw new IllegalArgumentException("SKU is required");
        }
        if (productVariantRepository.existsBySkuIgnoreCaseAndDeletedAtIsNull(sku.trim())) {
            throw new IllegalArgumentException("SKU already exists");
        }
    }

    private void validateSkuForUpdate(String sku, UUID variantId) {
        if (sku == null || sku.isBlank()) {
            throw new IllegalArgumentException("SKU is required");
        }
        if (productVariantRepository.existsBySkuIgnoreCaseAndDeletedAtIsNullAndIdNot(sku.trim(), variantId)) {
            throw new IllegalArgumentException("SKU already exists");
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private BigDecimal nullSafe(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private BigDecimal normalizeSalePrice(BigDecimal value) {
        BigDecimal normalized = nullSafe(value);
        return normalized.compareTo(BigDecimal.ZERO) > 0 ? normalized : null;
    }

    private String formatVariantLabel(ProductVariant variant) {
        String sku = variant.getSku() != null ? variant.getSku() : variant.getId().toString();
        String color = variant.getColor();
        String size = variant.getSize();
        String version = variant.getVersion();

        List<String> parts = new ArrayList<>();
        if (color != null && !color.isBlank()) parts.add("màu " + color);
        if (size != null && !size.isBlank()) parts.add("size " + size);
        if (version != null && !version.isBlank()) parts.add("phiên bản " + version);

        if (parts.isEmpty()) {
            return "biến thể (SKU: " + sku + ")";
        }
        return "biến thể " + String.join(", ", parts) + " (SKU: " + sku + ")";
    }
}
