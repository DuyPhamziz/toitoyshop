package com.example.recommendation.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.entity.Product;
import com.example.product.entity.ProductImage;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Admin controller for managing FP-Growth recommendation rules.
 *
 * Provides:
 * - POST /admin/recommendations/run      → Run FP-Growth mining
 * - GET  /admin/recommendations/rules    → List all rules with product names
 * - GET  /admin/recommendations/stats    → Mining statistics
 * - DELETE /admin/recommendations/rules  → Clear all rules
 */
@RestController
@RequestMapping("/admin/recommendations")
@RequiredArgsConstructor
@Slf4j
public class AdminRecommendationController {

    private final RecommendationMiningCoordinator recommendationMiningCoordinator;
    private final ProductRecommendationRepository recommendationRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;

    /**
     * POST /admin/recommendations/run
     * Run the FP-Growth algorithm to generate new association rules.
     */
    @PostMapping("/run")
    public ApiResponse<Map<String, Object>> runMining(
            @RequestParam(name = "min_support", required = false) Integer minSupport,
            @RequestParam(name = "min_confidence", required = false) Double minConfidence,
            @RequestParam(name = "min_co_views", required = false) Integer minCoViews) {
        log.info("[AdminRecommendations] FP-Growth mining triggered manually");
        long start = System.currentTimeMillis();
        int generated = recommendationMiningCoordinator.runMining(minSupport, minConfidence, minCoViews);
        long elapsed = System.currentTimeMillis() - start;

        Map<String, Object> config = new LinkedHashMap<>();
        config.put("minSupport", minSupport);
        config.put("minConfidence", minConfidence);
        config.put("minCoViews", minCoViews);

        return ApiResponse.success(
            "FP-Growth mining completed successfully.",
            Map.of(
                "generatedRecommendations", generated,
                "elapsedMs", elapsed,
                "timestamp", LocalDateTime.now().toString(),
                "appliedConfig", config
            )
        );
    }

    /**
     * GET /admin/recommendations/rules
     * Return all stored rules with product names AND images (for admin display).
     * Supports pagination and optional source filter.
     */
    @GetMapping("/rules")
    public ApiResponse<Map<String, Object>> getRules(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false) String source,  // "ORDER" or "BEHAVIOR"
            @RequestParam(required = false) String keyword
    ) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size);
        String normalizedKeyword = keyword != null ? keyword.trim() : "";

        var pageResult = !normalizedKeyword.isBlank()
            ? recommendationRepository.searchBySourceAndProductName(source, normalizedKeyword, pageable)
            : source != null && !source.isBlank()
                ? recommendationRepository.findBySourceOrderByConfidenceDesc(source, pageable)
                : recommendationRepository.findAllPaged(pageable);

        // Collect all product IDs (source + recommended)
        Set<UUID> productIds = new HashSet<>();
        pageResult.getContent().forEach(r -> {
            productIds.add(r.getProductId());
            productIds.add(r.getRecommendedProductId());
        });

        // Batch-fetch product names
        Map<UUID, String> productNames = productRepository.findAllById(productIds).stream()
            .collect(HashMap::new, (m, p) -> m.put(p.getId(), p.getName()), HashMap::putAll);

        // Batch-fetch default variant IDs → product ID
        Map<UUID, UUID> productToVariant = new HashMap<>();
        productVariantRepository.findFirstActiveVariantIdsByProductIds(new ArrayList<>(productIds))
            .forEach(row -> productToVariant.put((UUID) row[0], (UUID) row[1]));

        // Batch-fetch images for those variant IDs
        Map<UUID, String> variantToImage = new HashMap<>();
        if (!productToVariant.isEmpty()) {
            productImageRepository.findByVariantIdsOrderByIsMainDescCreatedAtAsc(new ArrayList<>(productToVariant.values()))
                .stream()
                .collect(java.util.stream.Collectors.groupingBy(img -> img.getVariant().getId(),
                    java.util.stream.Collectors.mapping(ProductImage::getUrl, java.util.stream.Collectors.toList())))
                .forEach((variantId, urls) -> {
                    if (!urls.isEmpty()) variantToImage.put(variantId, urls.get(0));
                });
        }

        // Map: productId → imageUrl
        Map<UUID, String> productImages = new HashMap<>();
        productToVariant.forEach((productId, variantId) -> {
            productImages.put(productId, variantToImage.get(variantId));
        });

        List<Map<String, Object>> rules = pageResult.getContent().stream()
            .map(r -> {
                Map<String, Object> rule = new LinkedHashMap<>();
                rule.put("id", r.getId());
                rule.put("productId", r.getProductId());
                rule.put("productName", productNames.getOrDefault(r.getProductId(), "—"));
                rule.put("productImage", productImages.get(r.getProductId()));
                rule.put("recommendedProductId", r.getRecommendedProductId());
                rule.put("recommendedProductName", productNames.getOrDefault(r.getRecommendedProductId(), "—"));
                rule.put("recommendedProductImage", productImages.get(r.getRecommendedProductId()));
                rule.put("confidence", Math.round(r.getConfidence() * 10000.0) / 100.0);
                double safeLift = r.getLift() != null ? r.getLift() : 1.0;
                rule.put("lift", Math.round(safeLift * 100.0) / 100.0);
                rule.put("source", r.getSource());
                rule.put("createdAt", r.getCreatedAt() != null ? r.getCreatedAt().toString() : null);
                return rule;
            })
            .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("rules", rules);
        response.put("page", pageResult.getNumber());
        response.put("size", pageResult.getSize());
        response.put("totalElements", pageResult.getTotalElements());
        response.put("totalPages", pageResult.getTotalPages());

        return ApiResponse.success("Recommendation rules retrieved.", response);
    }

    /**
     * GET /admin/recommendations/stats
     * Return mining statistics.
     */
    @GetMapping("/stats")
    public ApiResponse<Map<String, Object>> getStats() {
        try {
            long totalRules = recommendationRepository.count();

            Map<String, Long> bySource = new HashMap<>();
            bySource.put("ORDER", recommendationRepository.countBySource("ORDER"));
            bySource.put("BEHAVIOR", recommendationRepository.countBySource("BEHAVIOR"));

            LocalDateTime latest = recommendationRepository.findTopByOrderByCreatedAtDesc()
                    .map(ProductRecommendation::getCreatedAt)
                    .orElse(null);

            // Confidence distribution
            long highConf = recommendationRepository.countByConfidenceGreaterThanEqual(0.7);
            long medConf   = recommendationRepository.countByConfidenceBetween(0.3, 0.7);
            long lowConf   = recommendationRepository.countByConfidenceBetween(0.1, 0.3);

            Map<String, Object> topRecs = new LinkedHashMap<>();
            topRecs.put("totalRules", totalRules);
            topRecs.put("bySource", bySource);
            topRecs.put("lastGeneratedAt", latest != null ? latest.toString() : null);
            topRecs.put("confidenceDistribution", Map.of(
                "high", highConf,
                "medium", medConf,
                "low", lowConf
            ));

            return ApiResponse.success("Recommendation statistics.", topRecs);
        } catch (Exception ex) {
            log.error("Failed to load recommendation stats", ex);
            Map<String, Object> fallback = new LinkedHashMap<>();
            fallback.put("totalRules", 0);
            fallback.put("bySource", Map.of("ORDER", 0L, "BEHAVIOR", 0L));
            fallback.put("lastGeneratedAt", null);
            fallback.put("confidenceDistribution", Map.of("high", 0L, "medium", 0L, "low", 0L));
            return ApiResponse.success("Recommendation statistics fallback.", fallback);
        }
    }

    /**
     * DELETE /admin/recommendations/rules
     * Clear all recommendation rules (admin action).
     */
    @DeleteMapping("/rules")
    public ApiResponse<Void> clearRules() {
        log.warn("[AdminRecommendations] All recommendation rules cleared by admin");
        recommendationRepository.deleteAllInBatch();
        return ApiResponse.success("All recommendation rules cleared.", null);
    }
}