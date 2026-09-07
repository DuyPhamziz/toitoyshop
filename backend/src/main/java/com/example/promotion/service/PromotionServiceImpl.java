package com.example.promotion.service;

import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.promotion.dto.PromotionDetailResponse;
import com.example.promotion.dto.PromotionListResponse;
import com.example.promotion.dto.ProductPromotionResponse;
import com.example.promotion.dto.PublicPromotionResponse;
import com.example.promotion.dto.UpsertPromotionRequest;
import com.example.promotion.dto.VoucherValidationRequest;
import com.example.promotion.entity.Promotion;
import com.example.promotion.entity.PromotionProduct;
import com.example.promotion.repository.PromotionProductRepository;
import com.example.promotion.repository.PromotionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.stream.Collectors;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository promotionRepository;
    private final PromotionProductRepository promotionProductRepository;
    private final ProductRepository productRepository;

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public List<PromotionListResponse> getPromotions() {
        return promotionRepository.findAllByOrderByStartTimeDesc().stream()
                .map(this::mapToListResponse)
                .collect(Collectors.toList());
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public PromotionDetailResponse getPromotion(String promotionId) {
        Promotion promotion = promotionRepository.findById(UUID.fromString(promotionId))
                .orElseThrow(() -> new ResourceNotFoundException("Promotion", "id", promotionId));
        return mapToDetailResponse(promotion);
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public PromotionDetailResponse createPromotion(UpsertPromotionRequest request) {
        validateTimeRange(request.getStartTime(), request.getEndTime());
        validateCodeUniqueness(request.getCode());
        
        // Validate percent value based on type
        Promotion.Type promotionType = parseType(request.getType());
        validatePromotionPercent(promotionType, request.getPercent());

        Promotion promotion = Promotion.builder()
                .name(request.getName())
                .code(normalizeCode(request.getCode()))
                .type(promotionType)
                .percent(request.getPercent())
                .description(request.getDescription())
                .startTime(LocalDateTime.parse(request.getStartTime()))
                .endTime(LocalDateTime.parse(request.getEndTime()))
                .isActive(request.getIsActive() == null || request.getIsActive())
                .maxUsage(request.getMaxUsage())
                .currentUsage(0)
                .minOrderAmount(toBigDecimal(request.getMinOrderAmount()))
                .maxDiscountAmount(toBigDecimal(request.getMaxDiscountAmount()))
                .isPublic(request.getIsPublic() != null && request.getIsPublic())
                .plannedReopenAt(parsePlannedReopenAt(request.getPlannedReopenAt()))
                .build();
        promotion = promotionRepository.save(promotion);

        Set<Product> targets = resolveTargetProducts(request.getProductIds(), request.getCategoryIds());
        bindPromotionProducts(promotion, targets);

        return getPromotion(promotion.getId().toString());
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public PromotionDetailResponse updatePromotion(String promotionId, UpsertPromotionRequest request) {
        validateTimeRange(request.getStartTime(), request.getEndTime());
        if (request.getCode() != null && !request.getCode().isBlank()) {
            validateCodeUniquenessForUpdate(promotionId, request.getCode());
        }

        Promotion promotion = promotionRepository.findById(UUID.fromString(promotionId))
                .orElseThrow(() -> new ResourceNotFoundException("Promotion", "id", promotionId));

        // Validate percent if type is PERCENT or FIXED_AMOUNT
        Promotion.Type promotionType = request.getType() != null ? parseType(request.getType()) : promotion.getType();
        validatePromotionPercent(promotionType, request.getPercent());

        promotion.setName(request.getName());
        if (request.getCode() != null) {
            promotion.setCode(normalizeCode(request.getCode()));
        }
        if (request.getType() != null) {
            promotion.setType(parseType(request.getType()));
        }
        promotion.setPercent(request.getPercent());
        promotion.setDescription(request.getDescription());
        promotion.setStartTime(LocalDateTime.parse(request.getStartTime()));
        promotion.setEndTime(LocalDateTime.parse(request.getEndTime()));
        if (request.getIsActive() != null) {
            promotion.setIsActive(request.getIsActive());
        }
        if (request.getMaxUsage() != null) {
            promotion.setMaxUsage(request.getMaxUsage());
        }
        if (request.getMinOrderAmount() != null) {
            promotion.setMinOrderAmount(toBigDecimal(request.getMinOrderAmount()));
        }
        if (request.getMaxDiscountAmount() != null) {
            promotion.setMaxDiscountAmount(toBigDecimal(request.getMaxDiscountAmount()));
        }
        if (request.getIsPublic() != null) {
            promotion.setIsPublic(request.getIsPublic());
        }
        promotion.setPlannedReopenAt(parsePlannedReopenAt(request.getPlannedReopenAt()));
        promotionRepository.save(promotion);

        clearProductLinks(promotion);
        Set<Product> targets = resolveTargetProducts(request.getProductIds(), request.getCategoryIds());
        bindPromotionProducts(promotion, targets);

        return getPromotion(promotion.getId().toString());
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public PromotionDetailResponse updatePromotionStatus(String promotionId, boolean isActive) {
        Promotion promotion = promotionRepository.findById(UUID.fromString(promotionId))
                .orElseThrow(() -> new ResourceNotFoundException("Promotion", "id", promotionId));
        promotion.setIsActive(isActive);
        promotionRepository.save(promotion);

        if (!isActive) {
            clearProductLinks(promotion);
            return getPromotion(promotion.getId().toString());
        }

        List<PromotionProduct> links = promotionProductRepository.findByPromotionId(promotion.getId());
        for (PromotionProduct link : links) {
            Product product = link.getProduct();
            product.setPromotion(promotion);
            productRepository.save(product);
        }

        return getPromotion(promotion.getId().toString());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PublicPromotionResponse> getPublicPromotions() {
        LocalDateTime now = LocalDateTime.now();
        List<Promotion> promotions = promotionRepository.findActivePublicPromotions(now);

        // Backward-compatible fallback for legacy data that has no is_public flag set yet.
        if (promotions.isEmpty()) {
            promotions = promotionRepository.findActivePromotionsLegacy(now);
        }

        return promotions.stream()
                .map(this::mapToPublicResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> validateVoucher(VoucherValidationRequest request, String userId) {
        try {
            String code = normalizeCode(request.getCode());
            Promotion promotion = promotionRepository.findByCodeIgnoreCase(code)
                    .orElseThrow(() -> new BusinessException("INVALID_CODE", "Ma voucher khong ton tai"));

            LocalDateTime now = LocalDateTime.now();
            double subtotalVal = (request.getSubtotal() != null) ? request.getSubtotal() : 0.0;
            log.info("[Voucher] code={} subtotal={} now={}", code, subtotalVal, now);

            if (!Boolean.TRUE.equals(promotion.getIsActive())) {
                throw new BusinessException("INACTIVE_VOUCHER", "Voucher dang bi tat");
            }
            if (promotion.getStartTime() != null && now.isBefore(promotion.getStartTime())) {
                throw new BusinessException("VOUCHER_NOT_STARTED", "Voucher chua den ngay ap dung");
            }
            if (promotion.getEndTime() != null && now.isAfter(promotion.getEndTime())) {
                throw new BusinessException("VOUCHER_EXPIRED", "Voucher da het han");
            }
            if (promotion.getMaxUsage() != null && promotion.getCurrentUsage() >= promotion.getMaxUsage()) {
                throw new BusinessException("VOUCHER_EXHAUSTED", "Voucher da het luot su dung");
            }

            if (promotion.getMinOrderAmount() != null
                    && subtotalVal < promotion.getMinOrderAmount().doubleValue()) {
                throw new BusinessException("MIN_ORDER_NOT_MET",
                        "Don hang toi thieu " + formatVND(promotion.getMinOrderAmount().doubleValue()) + " de su dung voucher nay");
            }

            // Determine type — default to PERCENT if null
            Promotion.Type type = promotion.getType();
            if (type == null) type = Promotion.Type.PERCENT;

            // Calculate discount
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("code", promotion.getCode());
            result.put("name", promotion.getName());
            result.put("type", type.name());
            result.put("percent", promotion.getPercent());
            result.put("valid", true);

            double shippingFee = 25000.0;
            double discountAmount;
            double savingsOnSubtotal = 0;

            if (type == Promotion.Type.FREESHIP) {
                discountAmount = shippingFee;
                result.put("description", "Mien phi van chuyen");
                result.put("discountPercent", 0);
                result.put("formattedDiscount", "Mien phi van chuyen");
                result.put("discountAmount", (int) discountAmount);
                // FREESHIP: finalPrice is just the subtotal (shipping fee is waived separately)
                result.put("finalPrice", (int) Math.max(0, subtotalVal));
                result.put("savingsOnSubtotal", 0);
            } else if (type == Promotion.Type.FIXED_AMOUNT) {
                discountAmount = promotion.getPercent() != null ? promotion.getPercent() : 0;
                savingsOnSubtotal = discountAmount;
                result.put("description", "Giam " + formatVND(discountAmount));
                result.put("discountPercent", 0);
                result.put("formattedDiscount", formatVND(discountAmount));
                result.put("discountAmount", (int) discountAmount);
                // finalPrice = subtotal after discount (ensure >= 0)
                double finalPrice = Math.max(0, subtotalVal - savingsOnSubtotal);
                result.put("finalPrice", (int) finalPrice);
                result.put("savingsOnSubtotal", (int) savingsOnSubtotal);
            } else {
                // PERCENT type
                double rate = (promotion.getPercent() != null ? promotion.getPercent() : 0) / 100.0;
                double rawDiscount = subtotalVal * rate;
                if (promotion.getMaxDiscountAmount() != null
                        && rawDiscount > promotion.getMaxDiscountAmount().doubleValue()) {
                    rawDiscount = promotion.getMaxDiscountAmount().doubleValue();
                }
                discountAmount = Math.round(rawDiscount);
                savingsOnSubtotal = discountAmount;
                String maxCap = promotion.getMaxDiscountAmount() != null
                        ? " (toi da " + formatVND(promotion.getMaxDiscountAmount().doubleValue()) + ")"
                        : "";
                result.put("description", "Giam " + (int) promotion.getPercent() + "%" + maxCap);
                result.put("discountPercent", (int) (promotion.getPercent() != null ? promotion.getPercent() : 0));
                result.put("formattedDiscount", formatVND(discountAmount));
                result.put("discountAmount", (int) discountAmount);
                // finalPrice = subtotal after discount (ensure >= 0)
                double finalPrice = Math.max(0, subtotalVal - discountAmount);
                result.put("finalPrice", (int) finalPrice);
                result.put("savingsOnSubtotal", (int) savingsOnSubtotal);
            }

            return result;
        } catch (BusinessException e) {
            throw e; // re-throw BusinessException so GlobalExceptionHandler maps to correct HTTP status
        } catch (Exception e) {
            log.error("[Voucher] Unexpected error: {}", e.getMessage(), e);
            throw new BusinessException("INVALID_REQUEST", "Loi khi xu ly voucher: " + e.getMessage());
        }
    }

    @Override
    public void incrementUsage(String promotionCode) {
        if (promotionCode == null || promotionCode.isBlank()) return;
        promotionRepository.findByCodeIgnoreCase(promotionCode).ifPresent(promotion -> {
            promotion.setCurrentUsage(promotion.getCurrentUsage() + 1);
            promotionRepository.save(promotion);
        });
    }

    // --- Private helpers ---

    private Set<Product> resolveTargetProducts(List<String> productIds, List<String> categoryIds) {
        Set<Product> targets = new LinkedHashSet<>();

        if (productIds != null) {
            List<UUID> ids = productIds.stream()
                    .filter(id -> id != null && !id.isBlank())
                    .map(UUID::fromString)
                    .collect(Collectors.toList());
            targets.addAll(productRepository.findAllById(ids));
        }

        if (categoryIds != null) {
            List<UUID> ids = categoryIds.stream()
                    .filter(id -> id != null && !id.isBlank())
                    .map(UUID::fromString)
                    .collect(Collectors.toList());
            if (!ids.isEmpty()) {
                targets.addAll(productRepository.findByCategoryIdIn(ids));
            }
        }

        if (targets.isEmpty()) {
            throw new IllegalArgumentException("At least one product or category target is required");
        }

        return targets;
    }

    private void bindPromotionProducts(Promotion promotion, Set<Product> targets) {
        for (Product product : targets) {
            product.setPromotion(promotion);
            productRepository.save(product);

            PromotionProduct link = PromotionProduct.builder()
                    .promotion(promotion)
                    .product(product)
                    .build();
            promotionProductRepository.save(link);
        }
    }

    private void clearProductLinks(Promotion promotion) {
        List<PromotionProduct> existing = promotionProductRepository.findByPromotionId(promotion.getId());
        for (PromotionProduct link : existing) {
            Product product = link.getProduct();
            if (product != null && product.getPromotion() != null
                    && promotion.getId().equals(product.getPromotion().getId())) {
                product.setPromotion(null);
                productRepository.save(product);
            }
        }
        promotionProductRepository.deleteByPromotionId(promotion.getId());
    }

    private void validateTimeRange(String startTime, String endTime) {
        LocalDateTime start = LocalDateTime.parse(startTime);
        LocalDateTime end = LocalDateTime.parse(endTime);
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("End time must be after start time");
        }
    }

    private void validateCodeUniqueness(String code) {
        if (code == null || code.isBlank()) return;
        if (promotionRepository.findByCodeIgnoreCase(normalizeCode(code)).isPresent()) {
            throw new IllegalArgumentException("Voucher code '" + code + "' already exists");
        }
    }

    private void validateCodeUniquenessForUpdate(String promotionId, String code) {
        if (code == null || code.isBlank()) return;
        String normalized = normalizeCode(code);
        promotionRepository.findByCodeIgnoreCase(normalized).ifPresent(existing -> {
            if (!existing.getId().toString().equals(promotionId)) {
                throw new IllegalArgumentException("Voucher code '" + code + "' already exists");
            }
        });
    }

    private void validatePromotionPercent(Promotion.Type type, Integer percent) {
        // FREESHIP doesn't need percent validation
        if (type == Promotion.Type.FREESHIP) {
            return;
        }
        
        // PERCENT and FIXED_AMOUNT types require percent to be set and > 0
        if (percent == null || percent <= 0) {
            String typeName = (type == Promotion.Type.PERCENT) ? "phan tram" : "so tien";
            throw new IllegalArgumentException(
                "Khuyến mãi loại " + typeName + " phải có giá trị chiết khấu > 0. Vui lòng nhập giá trị hợp lệ."
            );
        }
    }

    private String normalizeCode(String code) {
        return code != null ? code.trim().toUpperCase().replaceAll("\\s+", "") : null;
    }

    private Promotion.Type parseType(String type) {
        if (type == null) return Promotion.Type.PERCENT;
        try {
            return Promotion.Type.valueOf(type.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Promotion.Type.PERCENT;
        }
    }

    private BigDecimal toBigDecimal(Double value) {
        return value != null ? BigDecimal.valueOf(value) : null;
    }

    private String formatVND(double amount) {
        return String.format("%,.0f đ", amount).replace(",", ".");
    }

    private LocalDateTime parsePlannedReopenAt(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return LocalDateTime.parse(value, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    /**
     * Trả về tất cả promotions áp dụng cho một sản phẩm (mọi trạng thái).
     * Dùng cho trang chi tiết sản phẩm.
     */
    @Transactional(readOnly = true)
    public List<ProductPromotionResponse> getPromotionsForProduct(String productId) {
        UUID productUUID = UUID.fromString(productId);
        List<PromotionProduct> links = promotionProductRepository.findByProductId(productUUID);
        LocalDateTime now = LocalDateTime.now();

        return links.stream()
                .map(link -> mapToProductPromotionResponse(link.getPromotion(), now))
                .sorted((a, b) -> {
                    // Active promotions first, then by endTime descending
                    if (!java.util.Objects.equals(a.getActive(), b.getActive())) {
                        return Boolean.compare(Boolean.TRUE.equals(b.getActive()), Boolean.TRUE.equals(a.getActive()));
                    }
                    return java.util.Objects.compare(b.getEndTime(), a.getEndTime(), java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder()));
                })
                .toList();
    }

    private ProductPromotionResponse mapToProductPromotionResponse(Promotion promo, LocalDateTime now) {
        boolean isActive = Boolean.TRUE.equals(promo.getIsActive());
        boolean isRunning = promo.getStartTime() != null && now.isAfter(promo.getStartTime())
                && promo.getEndTime() != null && now.isBefore(promo.getEndTime());
        boolean isExpired = promo.getEndTime() != null && now.isAfter(promo.getEndTime());
        boolean isUpcoming = promo.getStartTime() != null && now.isBefore(promo.getStartTime());

        String status;
        if (!isActive) {
            status = "INACTIVE";
        } else if (isRunning) {
            status = "ACTIVE";
        } else if (isUpcoming) {
            status = "UPCOMING";
        } else {
            status = "EXPIRED";
        }

        // Calculate discount for display (sample calculation at minOrderAmount=0)
        String discountPreview = calculateDiscountPreview(promo, 0.0);

        return ProductPromotionResponse.builder()
                .id(promo.getId().toString())
                .name(promo.getName())
                .code(promo.getCode())
                .type(promo.getType() != null ? promo.getType().name() : "PERCENT")
                .percent(promo.getPercent())
                .description(promo.getDescription())
                .startTime(promo.getStartTime() != null ? promo.getStartTime().toString() : null)
                .endTime(promo.getEndTime() != null ? promo.getEndTime().toString() : null)
                .active(isActive)
                .isPublic(Boolean.TRUE.equals(promo.getIsPublic()))
                .status(status)
                .maxUsage(promo.getMaxUsage())
                .currentUsage(promo.getCurrentUsage())
                .minOrderAmount(promo.getMinOrderAmount() != null ? promo.getMinOrderAmount().doubleValue() : null)
                .maxDiscountAmount(promo.getMaxDiscountAmount() != null ? promo.getMaxDiscountAmount().doubleValue() : null)
                .plannedReopenAt(promo.getPlannedReopenAt() != null ? promo.getPlannedReopenAt().toString() : null)
                .discountPreview(discountPreview)
                .build();
    }

    private String calculateDiscountPreview(Promotion promo, double subtotal) {
        if (promo == null) return null;
        Promotion.Type type = promo.getType();
        if (type == null) type = Promotion.Type.PERCENT;

        try {
            double rate = (promo.getPercent() != null ? promo.getPercent() : 0) / 100.0;
            double discount;
            if (type == Promotion.Type.FREESHIP) {
                return "Miễn phí vận chuyển";
            } else if (type == Promotion.Type.FIXED_AMOUNT) {
                discount = promo.getPercent() != null ? promo.getPercent() : 0;
                return "Giảm " + formatVND(discount);
            } else {
                discount = subtotal * rate;
                if (promo.getMaxDiscountAmount() != null && discount > promo.getMaxDiscountAmount().doubleValue()) {
                    discount = promo.getMaxDiscountAmount().doubleValue();
                }
                String cap = promo.getMaxDiscountAmount() != null
                        ? " (tối đa " + formatVND(promo.getMaxDiscountAmount().doubleValue()) + ")" : "";
                return "Giảm " + (int) promo.getPercent() + "%" + cap + " → tiết kiệm " + formatVND(discount);
            }
        } catch (Exception e) {
            return null;
        }
    }

    // --- Mapping ---

    private PromotionListResponse mapToListResponse(Promotion promotion) {
        int targetCount = promotionProductRepository.findByPromotionId(promotion.getId()).size();
        return PromotionListResponse.builder()
                .id(promotion.getId().toString())
                .name(promotion.getName())
                .code(promotion.getCode())
                .type(promotion.getType() != null ? promotion.getType().name() : "PERCENT")
                .percent(promotion.getPercent())
                .startTime(promotion.getStartTime() != null ? promotion.getStartTime().toString() : null)
                .endTime(promotion.getEndTime() != null ? promotion.getEndTime().toString() : null)
                .isActive(Boolean.TRUE.equals(promotion.getIsActive()))
                .maxUsage(promotion.getMaxUsage())
                .currentUsage(promotion.getCurrentUsage())
                .isPublic(Boolean.TRUE.equals(promotion.getIsPublic()))
                .targetCount(targetCount)
                .scope("PRODUCT")
                .build();
    }

    private PromotionDetailResponse mapToDetailResponse(Promotion promotion) {
        List<Product> products = promotionProductRepository.findByPromotionId(promotion.getId())
                .stream().map(PromotionProduct::getProduct).collect(Collectors.toList());

        Set<String> productIds = new LinkedHashSet<>();
        Set<String> categoryIds = new LinkedHashSet<>();
        for (Product product : products) {
            if (product.getId() != null) productIds.add(product.getId().toString());
            if (product.getCategory() != null && product.getCategory().getId() != null) {
                categoryIds.add(product.getCategory().getId().toString());
            }
        }

        return PromotionDetailResponse.builder()
                .id(promotion.getId().toString())
                .name(promotion.getName())
                .code(promotion.getCode())
                .type(promotion.getType() != null ? promotion.getType().name() : "PERCENT")
                .percent(promotion.getPercent())
                .description(promotion.getDescription())
                .startTime(promotion.getStartTime() != null ? promotion.getStartTime().toString() : null)
                .endTime(promotion.getEndTime() != null ? promotion.getEndTime().toString() : null)
                .isActive(Boolean.TRUE.equals(promotion.getIsActive()))
                .maxUsage(promotion.getMaxUsage())
                .currentUsage(promotion.getCurrentUsage())
                .minOrderAmount(promotion.getMinOrderAmount() != null ? promotion.getMinOrderAmount().doubleValue() : null)
                .maxDiscountAmount(promotion.getMaxDiscountAmount() != null ? promotion.getMaxDiscountAmount().doubleValue() : null)
                .isPublic(Boolean.TRUE.equals(promotion.getIsPublic()))
                .productIds(new ArrayList<>(productIds))
                .categoryIds(new ArrayList<>(categoryIds))
                .plannedReopenAt(promotion.getPlannedReopenAt() != null ? promotion.getPlannedReopenAt().toString() : null)
                .build();
    }

    private PublicPromotionResponse mapToPublicResponse(Promotion promotion) {
        return PublicPromotionResponse.builder()
                .id(promotion.getId().toString())
                .name(promotion.getName())
                .code(promotion.getCode())
                .type(promotion.getType() != null ? promotion.getType().name() : "PERCENT")
                .percent(promotion.getPercent())
                .description(promotion.getDescription())
                .startTime(promotion.getStartTime() != null ? promotion.getStartTime().toString() : null)
                .endTime(promotion.getEndTime() != null ? promotion.getEndTime().toString() : null)
                .minOrderAmount(promotion.getMinOrderAmount() != null ? promotion.getMinOrderAmount().doubleValue() : null)
                .maxDiscountAmount(promotion.getMaxDiscountAmount() != null ? promotion.getMaxDiscountAmount().doubleValue() : null)
                .build();
    }
}
