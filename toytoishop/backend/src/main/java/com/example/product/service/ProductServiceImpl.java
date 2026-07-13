package com.example.product.service;

import com.example.common.util.VmFormatUtils;
import com.example.product.dto.*;
import com.example.inventory.service.InventoryStockService;
import com.example.product.entity.Category;
import com.example.product.entity.Product;
import com.example.product.entity.ProductCost;
import com.example.product.entity.ProductImage;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductCostRepository;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.order.repository.OrderItemRepository;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/**
 * Service implementation for Product management
 */
@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class ProductServiceImpl implements ProductService {
    
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductCostRepository productCostRepository;
    private final ProductImageRepository productImageRepository;
    private final OrderItemRepository orderItemRepository;
    private final InventoryStockService inventoryStockService;
    
    @Override
    @PreAuthorize("hasRole('STAFF')")
    public ProductResponse createProduct(CreateProductRequest request) {
        Category category = categoryRepository.findById(UUID.fromString(request.getCategoryId()))
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        BigDecimal costPrice = nullSafe(request.getCostPrice());
        BigDecimal profitAmount = nullSafe(request.getProfitAmount());
        BigDecimal deductionAmount = nullSafe(request.getDeductionAmount());
        BigDecimal laborCost = nullSafe(request.getLaborCost());
        BigDecimal otherCost = nullSafe(request.getOtherCost());
        BigDecimal currentPrice = calculateCurrentPrice(costPrice, profitAmount, deductionAmount, laborCost, otherCost);

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
            .slug(toSlug(request.getName()))
                .category(category)
            .isActive(request.getIsActive() == null || request.getIsActive())
                .build();

        Product savedProduct = productRepository.save(product);
        syncDefaultVariant(savedProduct);

        ProductVariant defaultVariant = resolveDefaultVariant(savedProduct)
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "productId", savedProduct.getId().toString()));
        persistPrice(defaultVariant, costPrice, request.getSalePrice() != null ? request.getSalePrice() : currentPrice);
        persistImages(defaultVariant, request.getImageUrls(), request.getImageUrl());
        int initialStock = request.getStockQuantity() == null ? 0 : request.getStockQuantity();
        if (initialStock > 0) {
            inventoryStockService.increaseStock(defaultVariant.getId(), initialStock, null);
        }
        hydrateTransientFields(savedProduct, costPrice, profitAmount, deductionAmount, laborCost, otherCost, currentPrice, request.getSalePrice(), initialStock);
        enrichProduct(savedProduct);
        return mapToResponse(savedProduct);
    }
    
    @Override
    @PreAuthorize("hasRole('STAFF')")
    public ProductResponse updateProduct(String productId, UpdateProductRequest request) {
        Product product = findProductOrThrow(productId);
        
        if (request.getName() != null) {
            product.setName(request.getName());
            product.setSlug(toSlug(request.getName()));
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(UUID.fromString(request.getCategoryId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
            product.setCategory(category);
        }
        if (request.getIsActive() != null) {
            product.setIsActive(request.getIsActive());
        }

        Product updated = productRepository.save(product);
        syncDefaultVariant(updated);
        ProductVariant defaultVariant = resolveDefaultVariant(updated)
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "productId", updated.getId().toString()));
        ProductCost latestCost = productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(defaultVariant.getId()).orElse(null);
        BigDecimal costPrice = request.getCostPrice() != null ? request.getCostPrice() : latestCost != null ? latestCost.getImportPrice() : BigDecimal.ZERO;
        BigDecimal profitAmount = request.getProfitAmount() != null ? request.getProfitAmount() : BigDecimal.ZERO;
        BigDecimal deductionAmount = request.getDeductionAmount() != null ? request.getDeductionAmount() : BigDecimal.ZERO;
        BigDecimal laborCost = BigDecimal.ZERO;
        BigDecimal otherCost = BigDecimal.ZERO;
        BigDecimal currentPrice = calculateCurrentPrice(costPrice, profitAmount, deductionAmount, laborCost, otherCost);
        Integer currentStock = resolveDisplayStock(defaultVariant);
        persistPrice(defaultVariant, costPrice, request.getSalePrice() != null ? request.getSalePrice() : currentPrice);
        if ((request.getImageUrls() != null && !request.getImageUrls().isEmpty()) || request.getImageUrl() != null) {
            persistImages(defaultVariant, request.getImageUrls(), request.getImageUrl());
        }
        Integer stockToUse = request.getStockQuantity() != null ? request.getStockQuantity() : currentStock;
        hydrateTransientFields(updated, costPrice, profitAmount, deductionAmount, laborCost, otherCost, currentPrice, request.getSalePrice(), stockToUse);

        if (request.getStockQuantity() != null) {
            inventoryStockService.setStock(defaultVariant.getId(), request.getStockQuantity());
        }

        enrichProduct(updated);
        return mapToResponse(updated);
    }
    
    @Override
    @Transactional(readOnly = true, noRollbackFor = Exception.class)
    public ProductResponse getProductById(String productId) {
        Product product = findProductOrThrow(productId);
        enrichProduct(product);
        return mapToResponse(product);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(Pageable pageable) {
        Page<Product> page = productRepository.findDisplayableProducts(pageable);
        return toSellablePage(page, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public Page<ProductResponse> getAllProductsForAdmin(Pageable pageable) {
        return productRepository.findAll(pageable)
                .map(this::mapToResponseSafe);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllActiveProducts(Pageable pageable) {
        return getAllProducts(pageable);
    }
    
    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> searchProducts(String keyword, Pageable pageable) {
        Page<Product> page = productRepository.searchActiveByKeywordOrSlug(keyword, pageable);
        return toSellablePage(page, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public Page<ProductResponse> searchProductsForAdmin(String keyword, Pageable pageable) {
        Page<Product> page = productRepository.searchAllByKeyword(keyword, pageable);
        return page.map(this::mapToResponseSafe);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProductsByCategory(String categoryId, Pageable pageable) {
        Page<Product> page = productRepository.findDisplayableProductsByCategory(UUID.fromString(categoryId), pageable);
        return toSellablePage(page, pageable);
    }
    
    @Override
    @PreAuthorize("hasRole('STAFF')")
    public void deleteProduct(String productId) {
        Product product = findProductOrThrow(productId);

        // GUARD: Check each variant — if ANY variant has been sold, block deletion
        // and report exactly which variant(s) prevent deletion.
        List<ProductVariant> allVariants = productVariantRepository.findByProductId(product.getId());
        List<String> soldVariantLabels = allVariants.stream()
                .filter(v -> orderItemRepository.existsByVariantId(v.getId()))
                .map(this::formatVariantLabel)
                .toList();

        if (!soldVariantLabels.isEmpty()) {
            String message = "Không thể xóa sản phẩm này vì các biến thể sau đã được bán: "
                    + String.join(", ", soldVariantLabels)
                    + ". Vui lòng ngừng bán (deactivate) sản phẩm thay vì xóa.";
            throw new BusinessException("PRODUCT_HAS_SOLD_VARIANTS", message);
        }

        OffsetDateTime now = OffsetDateTime.now();
        product.setIsActive(false);
        product.setDeletedAt(now);
        productRepository.save(product);

        allVariants.forEach(variant -> {
            inventoryStockService.setStock(variant.getId(), 0);
            variant.setIsActive(false);
            variant.setDeletedAt(now);
            productVariantRepository.save(variant);
        });
    }

    @Override
    @PreAuthorize("hasRole('STAFF')")
    public ProductResponse deactivateProduct(String productId) {
        Product product = findProductOrThrow(productId);
        product.setIsActive(false);

        Product updated = productRepository.save(product);
        productVariantRepository.findByProductId(updated.getId()).forEach(variant -> {
            variant.setIsActive(false);
            productVariantRepository.save(variant);
        });

        enrichProduct(updated);
        return mapToResponse(updated);
    }
    
    @Override
    @PreAuthorize("hasRole('STAFF')")
    public void updateCurrentPrice(String productId, BigDecimal newPrice) {
        Product product = findProductOrThrow(productId);
        ProductVariant defaultVariant = resolveDefaultVariant(product)
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "productId", productId));
        ProductCost latestCost = productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(defaultVariant.getId()).orElse(null);
        BigDecimal importPrice = latestCost != null ? nullSafe(latestCost.getImportPrice()) : BigDecimal.ZERO;

        // Ghi lịch sử giá vào ProductCost (append-only)
        persistPrice(defaultVariant, importPrice, newPrice);

        // ĐỒNG THỜI sync vào ProductVariant để các query dùng variant.price không bị lệch
        defaultVariant.setPrice(importPrice);
        defaultVariant.setSalePrice(newPrice);
        defaultVariant.setUpdatedAt(OffsetDateTime.now());
        productVariantRepository.save(defaultVariant);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getBestSellers(int limit) {
        int effectiveLimit = Math.max(1, Math.min(limit, 20));
        List<String> successfulStatuses = Arrays.asList("PAID", "COMPLETED", "DELIVERED", "SHIPPED");
        List<UUID> topProductIds = orderItemRepository.findTopSellingProductIdsByStatuses(
                successfulStatuses,
                PageRequest.of(0, effectiveLimit)
            ).stream()
            .map(row -> row[0])
            .filter(UUID.class::isInstance)
            .map(UUID.class::cast)
                .toList();

        if (topProductIds.isEmpty()) {
            return List.of();
        }

        List<Product> products = productRepository.findAllById(topProductIds).stream()
            .filter(product -> product.getDeletedAt() == null)
            .filter(product -> !Boolean.FALSE.equals(product.getIsActive()))
            .toList();

        return topProductIds.stream()
            .map(id -> products.stream().filter(p -> id.equals(p.getId())).findFirst().orElse(null))
            .filter(java.util.Objects::nonNull)
            .map(this::mapToSellableResponse)
            .filter(java.util.Objects::nonNull)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getNewArrivals(int limit) {
        int effectiveLimit = Math.max(1, Math.min(limit, 20));
        List<Product> latestProducts = productRepository.findLatestDisplayableProducts(PageRequest.of(0, effectiveLimit));

        return latestProducts.stream()
                .map(this::mapToSellableResponse)
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    private Product findProductOrThrow(String productId) {
        Product product = productRepository.findById(UUID.fromString(productId))
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
        if (product.getDeletedAt() != null) {
            throw new ResourceNotFoundException("Product", "id", productId);
        }
        return product;
    }
    
    private ProductResponse mapToResponse(Product product) {
        ProductVariant primaryVariant = resolvePrimaryVariant(product);
        int totalStock = resolveTotalActiveStock(product.getId());
        List<String> imageUrls = primaryVariant != null
                ? productImageRepository.findByVariantIdOrderByIsMainDescCreatedAtAsc(primaryVariant.getId()).stream()
                    .map(ProductImage::getUrl)
                    .filter(url -> url != null && !url.isBlank())
                    .toList()
                : List.of();
        String primaryImageUrl = !imageUrls.isEmpty() ? imageUrls.get(0) : product.getImageUrl();

        // Resolve các trường formatted VND
        BigDecimal priceVal = product.getCurrentPrice() != null ? product.getCurrentPrice()
                : (primaryVariant != null ? primaryVariant.getPrice() : BigDecimal.ZERO);
        BigDecimal saleVal = product.getSalePrice() != null ? product.getSalePrice()
                : (primaryVariant != null ? primaryVariant.getSalePrice() : null);

        return ProductResponse.builder()
                .id(product.getId().toString())
            .defaultVariantId(primaryVariant != null ? primaryVariant.getId().toString() : null)
                .name(product.getName())
            .slug(product.getSlug())
                .description(product.getDescription())
                .imageUrl(primaryImageUrl)
            .image(primaryImageUrl)
                .imageUrls(imageUrls)
                .costPrice(product.getCostPrice())
                .profitAmount(product.getProfitAmount())
                .deductionAmount(product.getDeductionAmount())
                .laborCost(product.getLaborCost())
                .otherCost(product.getOtherCost())
                .salePrice(saleVal)
                .currentPrice(priceVal)
                .price(priceVal)
                .stockQuantity(totalStock)
            .stock(totalStock)
                .category(product.getCategory() != null ? mapCategoryToResponse(product.getCategory()) : null)
                .isActive(product.getIsActive())
                .createdAt(product.getCreatedAt() != null ? product.getCreatedAt().toString() : null)
                .updatedAt(product.getUpdatedAt() != null ? product.getUpdatedAt().toString() : null)
                // Formatted fields
                .priceFormatted(VmFormatUtils.formatVndSymbol(priceVal))
                .salePriceFormatted(saleVal != null ? VmFormatUtils.formatVndSymbol(saleVal) : null)
                .currentPriceFormatted(VmFormatUtils.formatVndSymbol(
                        saleVal != null ? saleVal : priceVal))
                .costPriceFormatted(VmFormatUtils.formatVndSymbol(product.getCostPrice()))
                .profitAmountFormatted(VmFormatUtils.formatVndSymbol(product.getProfitAmount()))
                .deductionAmountFormatted(VmFormatUtils.formatVndSymbol(product.getDeductionAmount()))
                .laborCostFormatted(VmFormatUtils.formatVndSymbol(product.getLaborCost()))
                .otherCostFormatted(VmFormatUtils.formatVndSymbol(product.getOtherCost()))
                .createdAtFormatted(VmFormatUtils.formatDatetime(product.getCreatedAt()))
                .updatedAtFormatted(VmFormatUtils.formatDatetime(product.getUpdatedAt()))
                .build();
    }

    private int resolveTotalActiveStock(UUID productId) {
        if (productId == null) {
            return 0;
        }
        return productVariantRepository.findByProductIdAndDeletedAtIsNullOrderByCreatedAtDesc(productId).stream()
                .filter(variant -> Boolean.TRUE.equals(variant.getIsActive()))
                .mapToInt(variant -> inventoryStockService.getAvailableStock(variant.getId()))
                .sum();
    }

    private ProductResponse mapToResponseSafe(Product product) {
        try {
            enrichProduct(product);
            return mapToResponse(product);
        } catch (Exception ex) {
            log.warn("Skip enrich for product {} due to mapping error: {}", product.getId(), ex.getMessage());
            return buildFallbackResponse(product);
        }
    }

    private ProductResponse buildFallbackResponse(Product product) {
        BigDecimal zero = BigDecimal.ZERO;
        return ProductResponse.builder()
                .id(product.getId() != null ? product.getId().toString() : null)
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .imageUrls(List.of())
                .isActive(product.getIsActive() != null ? product.getIsActive() : true)
                .stockQuantity(0)
                .price(zero)
                .currentPrice(zero)
                .priceFormatted(VmFormatUtils.formatVndSymbol(zero))
                .currentPriceFormatted(VmFormatUtils.formatVndSymbol(zero))
                .build();
    }

    private void syncDefaultVariant(Product product) {
        ProductVariant variant = resolveDefaultVariant(product)
                .orElseGet(() -> ProductVariant.builder()
                        .product(product)
                        .version("DEFAULT")
                        .build());

        variant.setProduct(product);
        variant.setPrice(nullSafe(product.getCurrentPrice()));
        variant.setSalePrice(product.getSalePrice());
        variant.setIsActive(Boolean.TRUE.equals(product.getIsActive()));
        variant.setDeletedAt(product.getDeletedAt());
        if (variant.getVersion() == null || variant.getVersion().isBlank()) {
            variant.setVersion("DEFAULT");
        }
        if (variant.getSku() == null || variant.getSku().isBlank()) {
            String slug = product.getSlug() != null ? product.getSlug() : toSlug(product.getName());
            variant.setSku(slug + "-default");
        }

        productVariantRepository.save(variant);
    }

    private java.util.Optional<ProductVariant> resolveDefaultVariant(Product product) {
        if (product.getId() == null) {
            return java.util.Optional.empty();
        }

        return productVariantRepository.findFirstByProductIdAndDeletedAtIsNullOrderByIdAsc(product.getId())
            .or(() -> productVariantRepository.findFirstByProductIdOrderByIdAsc(product.getId()));
    }

    private BigDecimal calculateCurrentPrice(
            BigDecimal costPrice,
            BigDecimal profitAmount,
            BigDecimal deductionAmount,
            BigDecimal laborCost,
            BigDecimal otherCost
    ) {
        BigDecimal calculated = costPrice
                .add(profitAmount)
                .add(laborCost)
                .add(otherCost)
                .subtract(deductionAmount);
        return calculated.max(BigDecimal.ZERO);
    }

    private BigDecimal nullSafe(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private void persistPrice(ProductVariant variant, BigDecimal importPrice, BigDecimal salePrice) {
        ProductCost price = ProductCost.builder()
                .variant(variant)
                .importPrice(importPrice)
                .salePrice(salePrice)
                .createdAt(OffsetDateTime.now())
                .build();
        productCostRepository.save(price);
    }

    private void persistImages(ProductVariant variant, List<String> imageUrls, String fallbackImageUrl) {
        if (variant == null) {
            return;
        }

        List<String> normalizedUrls = new ArrayList<>();
        if (imageUrls != null) {
            normalizedUrls.addAll(
                    imageUrls.stream()
                            .filter(url -> url != null && !url.isBlank())
                            .map(String::trim)
                            .distinct()
                            .toList()
            );
        }
        if (normalizedUrls.isEmpty() && fallbackImageUrl != null && !fallbackImageUrl.isBlank()) {
            normalizedUrls.add(fallbackImageUrl.trim());
        }
        if (normalizedUrls.isEmpty()) {
            return;
        }

        productImageRepository.deleteByVariantId(variant.getId());
        for (int i = 0; i < normalizedUrls.size(); i++) {
            ProductImage image = ProductImage.builder()
                    .variant(variant)
                    .url(normalizedUrls.get(i))
                    .isMain(i == 0)
                    .build();
            productImageRepository.save(image);
        }
    }

    private void enrichProduct(Product product) {
        ProductVariant variant = resolvePrimaryVariant(product);
        ProductCost latestCost = variant != null
                ? productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(variant.getId()).orElse(null)
                : null;
        ProductImage image = variant != null
            ? productImageRepository.findFirstByVariantIdOrderByIdAsc(variant.getId()).orElse(null)
            : null;

        BigDecimal importPrice = latestCost != null ? nullSafe(latestCost.getImportPrice()) : BigDecimal.ZERO;
        BigDecimal salePrice = latestCost != null ? latestCost.getSalePrice() : null;
        BigDecimal currentPrice = salePrice != null ? salePrice : (variant != null ? variant.getPrice() : BigDecimal.ZERO);
        BigDecimal profitPrice = BigDecimal.ZERO;
        BigDecimal deduct = BigDecimal.ZERO;
        BigDecimal laborCost = BigDecimal.ZERO;
        BigDecimal otherCost = BigDecimal.ZERO;
        int availableStock = resolveDisplayStock(variant);

        hydrateTransientFields(
                product,
                importPrice,
                profitPrice,
                deduct,
                laborCost,
                otherCost,
                currentPrice,
                salePrice,
                availableStock
        );
        product.setImageUrl(image != null ? image.getUrl() : null);
    }

    private int resolveDisplayStock(ProductVariant variant) {
        if (variant == null || variant.getId() == null) {
            return 0;
        }
        return inventoryStockService.getAvailableStock(variant.getId());
    }

    private Page<ProductResponse> toSellablePage(Page<Product> page, Pageable pageable) {
        List<ProductResponse> content = page.getContent().stream()
                .map(this::mapToSellableResponse)
                .filter(java.util.Objects::nonNull)
                .toList();

        if (content.isEmpty() && !page.getContent().isEmpty()) {
            List<ProductResponse> fallback = page.getContent().stream()
                    .map(this::mapToDisplayFallbackResponse)
                    .filter(java.util.Objects::nonNull)
                    .toList();
            return new PageImpl<>(fallback, pageable, page.getTotalElements());
        }

        return new PageImpl<>(content, pageable, page.getTotalElements());
    }

    private ProductResponse mapToSellableResponse(Product product) {
        ProductVariant variant = findBestVariant(product, true);
        if (variant == null) {
            return null;
        }
        enrichProductByVariant(product, variant);
        return mapToResponse(product);
    }

    private ProductResponse mapToDisplayFallbackResponse(Product product) {
        if (Boolean.FALSE.equals(product.getIsActive()) || product.getDeletedAt() != null) {
            return null;
        }

        ProductVariant variant = findBestVariant(product, false);
        if (variant == null) {
            return null;
        }

        enrichProductByVariant(product, variant);
        return mapToResponse(product);
    }

    private ProductVariant resolvePrimaryVariant(Product product) {
        ProductVariant sellable = findBestVariant(product, true);
        if (sellable != null) {
            return sellable;
        }
        ProductVariant active = findBestVariant(product, false);
        if (active != null) {
            return active;
        }
        return resolveDefaultVariant(product).orElse(null);
    }

    private ProductVariant findBestVariant(Product product, boolean requireStock) {
        if (product == null || product.getId() == null) {
            return null;
        }

        List<ProductVariant> variants = productVariantRepository.findByProductId(product.getId()).stream()
                .filter(variant -> variant.getDeletedAt() == null)
                .filter(variant -> Boolean.TRUE.equals(variant.getIsActive()))
                .toList();

        if (variants.isEmpty()) {
            return null;
        }

        if (!requireStock) {
            return variants.stream()
                    .min(Comparator.comparing(ProductVariant::getId))
                    .orElse(null);
        }

        return variants.stream()
                .filter(variant -> inventoryStockService.getAvailableStock(variant.getId()) > 0)
                .max(Comparator.comparingInt(variant -> inventoryStockService.getAvailableStock(variant.getId())))
                .orElse(null);
    }

    private void enrichProductByVariant(Product product, ProductVariant variant) {
        ProductCost latestCost = productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(variant.getId()).orElse(null);
        ProductImage image = productImageRepository.findFirstByVariantIdOrderByIdAsc(variant.getId()).orElse(null);

        BigDecimal importPrice = latestCost != null ? nullSafe(latestCost.getImportPrice()) : BigDecimal.ZERO;
        BigDecimal salePrice = latestCost != null ? latestCost.getSalePrice() : variant.getSalePrice();
        BigDecimal currentPrice = salePrice != null ? salePrice : nullSafe(variant.getPrice());
        int availableStock = resolveDisplayStock(variant);

        hydrateTransientFields(
                product,
                importPrice,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                currentPrice,
                salePrice,
                availableStock
        );
        product.setImageUrl(image != null ? image.getUrl() : null);
    }

    private void hydrateTransientFields(
            Product product,
            BigDecimal costPrice,
            BigDecimal profitAmount,
            BigDecimal deductionAmount,
            BigDecimal laborCost,
            BigDecimal otherCost,
            BigDecimal currentPrice,
            BigDecimal salePrice,
            Integer stockQuantity
    ) {
        product.setCostPrice(costPrice);
        product.setProfitAmount(profitAmount);
        product.setDeductionAmount(deductionAmount);
        product.setLaborCost(laborCost);
        product.setOtherCost(otherCost);
        product.setCurrentPrice(currentPrice);
        product.setSalePrice(salePrice);
        product.setStockQuantity(stockQuantity != null ? stockQuantity : 0);
        product.setQuantity(product.getStockQuantity());
        if (product.getIsActive() == null) {
            product.setIsActive(true);
        }
    }

    private String toSlug(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim().toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-");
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
    
    private CategoryResponse mapCategoryToResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .description(category.getDescription())
            .imageUrl(null)
            .displayOrder(null)
                .createdAt(category.getCreatedAt())
            .updatedAt(null)
                .parentId(category.getParent() != null ? category.getParent().getId() : null)
                .parentName(category.getParent() != null ? category.getParent().getName() : null)
                .build();
    }
}
