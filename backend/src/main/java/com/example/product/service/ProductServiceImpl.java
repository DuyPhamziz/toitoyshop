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
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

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
        ProductVariant defaultVariant = syncDefaultVariantAndReturn(savedProduct);

        BigDecimal salePrice = normalizeSalePrice(request.getSalePrice());
        BigDecimal finalPrice = salePrice != null ? salePrice : currentPrice;
        persistPrice(defaultVariant, costPrice, finalPrice);
        
        // ✅ HOTFIX: Sync variant price fields immediately to ensure DB consistency
        // Without this, variant.price stays 0 in DB, causing list API to return price=0
        defaultVariant.setPrice(currentPrice);
        defaultVariant.setSalePrice(salePrice);
        defaultVariant.setUpdatedAt(OffsetDateTime.now());
        productVariantRepository.save(defaultVariant);
        
        persistImages(defaultVariant, request.getImageUrls(), request.getImageUrl());
        int initialStock = request.getStockQuantity() == null ? 1 : Math.max(request.getStockQuantity(), 1);
        inventoryStockService.increaseStock(defaultVariant.getId(), initialStock, null);
        hydrateTransientFields(savedProduct, costPrice, profitAmount, deductionAmount, laborCost, otherCost, currentPrice, finalPrice, initialStock);
        // Don't call enrichProduct() here - it overwrites prices. Use directly from hydrated fields.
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
        ProductVariant defaultVariant = syncDefaultVariantAndReturn(updated);
        ProductCost latestCost = productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(defaultVariant.getId()).orElse(null);
        BigDecimal costPrice = request.getCostPrice() != null ? request.getCostPrice() : latestCost != null ? latestCost.getImportPrice() : BigDecimal.ZERO;
        BigDecimal profitAmount = request.getProfitAmount() != null ? request.getProfitAmount() : BigDecimal.ZERO;
        BigDecimal deductionAmount = request.getDeductionAmount() != null ? request.getDeductionAmount() : BigDecimal.ZERO;
        BigDecimal laborCost = BigDecimal.ZERO;
        BigDecimal otherCost = BigDecimal.ZERO;
        BigDecimal currentPrice = calculateCurrentPrice(costPrice, profitAmount, deductionAmount, laborCost, otherCost);
        Integer currentStock = resolveDisplayStock(defaultVariant);
        BigDecimal salePrice = normalizeSalePrice(request.getSalePrice());
        BigDecimal finalPrice = salePrice != null ? salePrice : currentPrice;
        persistPrice(defaultVariant, costPrice, finalPrice);
        
        // ✅ HOTFIX: Sync variant price fields immediately to ensure DB consistency
        defaultVariant.setPrice(currentPrice);
        defaultVariant.setSalePrice(salePrice);
        defaultVariant.setUpdatedAt(OffsetDateTime.now());
        productVariantRepository.save(defaultVariant);
        
        if ((request.getImageUrls() != null && !request.getImageUrls().isEmpty()) || request.getImageUrl() != null) {
            persistImages(defaultVariant, request.getImageUrls(), request.getImageUrl());
        }
        Integer stockToUse = request.getStockQuantity() != null ? request.getStockQuantity() : currentStock;
        hydrateTransientFields(updated, costPrice, profitAmount, deductionAmount, laborCost, otherCost, currentPrice, finalPrice, stockToUse);

        if (request.getStockQuantity() != null) {
            inventoryStockService.setStock(defaultVariant.getId(), request.getStockQuantity());
        }

        // Don't call enrichProduct() here - it overwrites prices. Use directly from hydrated fields.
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
        BigDecimal normalizedNewPrice = nullSafe(newPrice);
        persistPrice(defaultVariant, importPrice, normalizedNewPrice);

        // ĐỒNG THỜI sync vào ProductVariant để các query dùng variant.price không bị lệch
        defaultVariant.setPrice(normalizedNewPrice);
        defaultVariant.setSalePrice(null);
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

    @Override
    @Transactional(readOnly = true)
    public List<ProductSuggestionDto> getSearchSuggestions(String query, int limit) {
        if (query == null || query.isBlank()) {
            return List.of();
        }
        int effectiveLimit = Math.max(1, Math.min(limit, 10));
        Page<Product> page = productRepository.searchActiveByKeywordOrSlug(query.trim(), PageRequest.of(0, effectiveLimit));


        return page.getContent().stream().map(product -> {
            ProductResponse resp = mapToResponseSafe(product);
            return ProductSuggestionDto.builder()
                    .id(product.getId())
                    .name(product.getName())
                    .categoryName(product.getCategory() != null ? product.getCategory().getName() : "Sản phẩm")
                    .mainImage(resp != null ? resp.getImageUrl() : resolveFallbackProductImageUrl(product))
                    .minPrice(resp != null && resp.getCurrentPrice() != null ? resp.getCurrentPrice() : BigDecimal.ZERO)
                    .build();
        }).toList();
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

        if (imageUrls.isEmpty() && product.getId() != null) {
            imageUrls = productImageRepository.findByProductIdOrderByIsMainDescCreatedAtAsc(product.getId()).stream()
                    .map(ProductImage::getUrl)
                    .filter(url -> url != null && !url.isBlank())
                    .toList();
        }

        String primaryImageUrl = !imageUrls.isEmpty() ? imageUrls.get(0) : resolveFallbackProductImageUrl(product);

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

    private String resolveFallbackProductImageUrl(Product product) {
        if (product == null) return "/images/products/one-piece-logo.svg";
        if (product.getImageUrl() != null && !product.getImageUrl().isBlank() && !product.getImageUrl().contains("placeholder")) {
            return product.getImageUrl();
        }
        String text = (product.getSlug() != null ? product.getSlug() : "") + " "
                + (product.getName() != null ? product.getName() : "") + " "
                + (product.getCategory() != null ? product.getCategory().getName() + " " + product.getCategory().getSlug() : "");
        String lower = text.toLowerCase(Locale.ROOT);

        if (lower.contains("spy") || lower.contains("anya") || lower.contains("loid") || lower.contains("yor") || lower.contains("forger")) {
            return "/images/products/spy-x-family-logo.svg";
        }
        if (lower.contains("demon") || lower.contains("kimetsu") || lower.contains("tanjiro") || lower.contains("nezuko") || lower.contains("rengoku") || lower.contains("diệt quỷ")) {
            return "/images/products/demon-slayer-logo.svg";
        }
        if (lower.contains("chainsaw") || lower.contains("denji") || lower.contains("power") || lower.contains("pochita") || lower.contains("makima")) {
            return "/images/products/chainsaw-man-figurine.jpg";
        }
        if (lower.contains("jujutsu") || lower.contains("jjk") || lower.contains("gojo") || lower.contains("sukuna") || lower.contains("yuji") || lower.contains("itadori")) {
            return "/images/products/jujutsu-kaisen-logo.png";
        }
        if (lower.contains("piece") || lower.contains("luffy") || lower.contains("zoro") || lower.contains("hải tặc")) {
            return "/images/products/one-piece-logo.svg";
        }
        if (lower.contains("naruto") || lower.contains("sasuke") || lower.contains("kakashi") || lower.contains("itachi")) {
            return "/images/products/naruto-cosplay.jpg";
        }
        if (lower.contains("frieren") || lower.contains("fern") || lower.contains("stark")) {
            return "/images/products/frieren-logo.png";
        }
        if (lower.contains("blue lock") || lower.contains("isagi") || lower.contains("nagi") || lower.contains("rin")) {
            return "/images/products/blue-lock-logo.svg";
        }
        if (lower.contains("haikyuu") || lower.contains("hinata") || lower.contains("kageyama") || lower.contains("kenma")) {
            return "/images/products/haikyuu-logo.png";
        }
        if (lower.contains("oshi no ko") || lower.contains("hoshino") || lower.contains("ai")) {
            return "/images/products/oshi-no-ko-logo.svg";
        }
        if (lower.contains("ghibli") || lower.contains("totoro") || lower.contains("kiki") || lower.contains("vô diện") || lower.contains("no-face") || lower.contains("plush") || lower.contains("gấu bông")) {
            return "/images/products/studio-ghibli.jpg";
        }
        if (lower.contains("manga") || lower.contains("truyện") || lower.contains("tập")) {
            return "/images/products/manga-one-piece-vol-108.svg";
        }
        return "/images/products/one-piece-logo.svg";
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
        String fallbackImg = resolveFallbackProductImageUrl(product);
        return ProductResponse.builder()
                .id(product.getId() != null ? product.getId().toString() : null)
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(fallbackImg)
                .image(fallbackImg)
                .imageUrls(List.of(fallbackImg))
                .isActive(product.getIsActive() != null ? product.getIsActive() : true)
                .stockQuantity(0)
                .price(zero)
                .currentPrice(zero)
                .priceFormatted(VmFormatUtils.formatVndSymbol(zero))
                .currentPriceFormatted(VmFormatUtils.formatVndSymbol(zero))
                .build();
    }

    private ProductVariant syncDefaultVariantAndReturn(Product product) {
        ProductVariant variant = resolveDefaultVariant(product)
                .orElseGet(() -> ProductVariant.builder()
                        .product(product)
                        .version("DEFAULT")
                        .build());

        variant.setProduct(product);
        variant.setPrice(nullSafe(product.getCurrentPrice()));
        // Nếu không có salePrice thì dùng currentPrice để card hiển thị đúng giá
        variant.setSalePrice(product.getSalePrice() != null ? product.getSalePrice() : nullSafe(product.getCurrentPrice()));
        variant.setIsActive(Boolean.TRUE.equals(product.getIsActive()));
        variant.setDeletedAt(product.getDeletedAt());
        if (variant.getVersion() == null || variant.getVersion().isBlank()) {
            variant.setVersion("DEFAULT");
        }
        if (variant.getSku() == null || variant.getSku().isBlank()) {
            String slug = product.getSlug() != null ? product.getSlug() : toSlug(product.getName());
            variant.setSku(slug + "-default");
        }

        return productVariantRepository.save(variant);
    }

    private void syncDefaultVariant(Product product) {
        syncDefaultVariantAndReturn(product);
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

    private BigDecimal normalizeSalePrice(BigDecimal value) {
        BigDecimal normalized = nullSafe(value);
        return normalized.compareTo(BigDecimal.ZERO) > 0 ? normalized : null;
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
        
        // ✅ HOTFIX: Improve price resolution to prefer non-zero prices
        // If ProductCost.salePrice is 0, try variant.salePrice next
        // Then fall back to variant.price
        BigDecimal salePrice = null;
        if (latestCost != null && latestCost.getSalePrice() != null && latestCost.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
            salePrice = latestCost.getSalePrice();
        } else if (variant != null && variant.getSalePrice() != null && variant.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
            salePrice = variant.getSalePrice();
        }
        
        BigDecimal currentPrice;
        if (salePrice != null && salePrice.compareTo(BigDecimal.ZERO) > 0) {
            currentPrice = salePrice;
        } else if (variant != null && variant.getPrice() != null && variant.getPrice().compareTo(BigDecimal.ZERO) > 0) {
            currentPrice = variant.getPrice();
        } else {
            currentPrice = BigDecimal.ZERO;
        }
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

        List<UUID> variantIds = variants.stream()
                .map(ProductVariant::getId)
                .collect(Collectors.toList());
        Map<UUID, Integer> stockMap = inventoryStockService.getAvailableStocks(variantIds);

        return variants.stream()
                .filter(variant -> stockMap.getOrDefault(variant.getId(), 0) > 0)
                .max(
                        Comparator.comparingInt((ProductVariant variant) -> stockMap.getOrDefault(variant.getId(), 0))
                                .thenComparing((a, b) -> resolveVariantDisplayPrice(a).compareTo(resolveVariantDisplayPrice(b)))
                )
                .orElse(null);
    }

    private BigDecimal resolveVariantDisplayPrice(ProductVariant variant) {
        if (variant == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal salePrice = variant.getSalePrice();
        if (salePrice != null && salePrice.compareTo(BigDecimal.ZERO) > 0) {
            return salePrice;
        }
        BigDecimal price = variant.getPrice();
        if (price != null && price.compareTo(BigDecimal.ZERO) > 0) {
            return price;
        }
        return BigDecimal.ZERO;
    }

    private void enrichProductByVariant(Product product, ProductVariant variant) {
        ProductCost latestCost = productCostRepository.findTopByVariantIdOrderByCreatedAtDescIdDesc(variant.getId()).orElse(null);
        ProductImage image = productImageRepository.findFirstByVariantIdOrderByIdAsc(variant.getId()).orElse(null);

        BigDecimal importPrice = latestCost != null ? nullSafe(latestCost.getImportPrice()) : BigDecimal.ZERO;
        
        // ✅ HOTFIX: Improve price resolution to prefer non-zero prices
        // If ProductCost.salePrice is 0, try ProductCost.importPrice next
        // Then fall back to variant.salePrice, then variant.price
        BigDecimal salePrice = null;
        if (latestCost != null && latestCost.getSalePrice() != null && latestCost.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
            salePrice = latestCost.getSalePrice();
        } else if (variant.getSalePrice() != null && variant.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
            salePrice = variant.getSalePrice();
        }
        
        BigDecimal currentPrice;
        if (salePrice != null && salePrice.compareTo(BigDecimal.ZERO) > 0) {
            currentPrice = salePrice;
        } else if (variant.getPrice() != null && variant.getPrice().compareTo(BigDecimal.ZERO) > 0) {
            currentPrice = variant.getPrice();
        } else {
            currentPrice = BigDecimal.ZERO;
        }
        // Nếu variant không có salePrice và cũng không có base price (chưa set giá), fallback về 0
        if (currentPrice == null || currentPrice.compareTo(BigDecimal.ZERO) == 0) {
            currentPrice = BigDecimal.ZERO;
        }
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
