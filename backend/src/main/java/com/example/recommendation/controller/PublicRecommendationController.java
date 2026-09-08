package com.example.recommendation.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.dto.ProductResponse;
import com.example.product.service.ProductService;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.security.AccessControlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

/**
 * Public endpoint — returns FP-Growth product recommendations for a given product.
 * Security: GET /products/** is permitAll in SecurityConfig.
 */
@RestController
@RequiredArgsConstructor
@Slf4j
public class PublicRecommendationController {

    private final ProductRecommendationRepository recommendationRepository;
    private final ProductService productService;
    private final EnhancedRecommendationService enhancedRecommendationService;
    private final AccessControlService accessControlService;

    /**
     * GET /api/products/{productId}/recommendations
     * Returns up to 4 products that are frequently bought together with the given product.
     */
    @GetMapping({"/products/{productId}/recommendations", "/public/products/{productId}/recommendations"})
    public ApiResponse<List<ProductResponse>> getRecommendations(@PathVariable UUID productId) {
        List<ProductRecommendationRepository.RecommendationLite> recommendations =
            recommendationRepository.findRecommendationsLiteByProductId(productId, PageRequest.of(0, 4));

        if (recommendations.isEmpty()) {
            return ApiResponse.success(List.of());
        }

        List<UUID> recommendedIds = recommendations.stream()
                .map(ProductRecommendationRepository.RecommendationLite::getRecommendedProductId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        List<ProductResponse> products = recommendedIds.stream()
                .map(id -> {
                    try {
                        return productService.getProductById(id.toString());
                    } catch (Exception ignored) {
                        return null;
                    }
                })
                .filter(Objects::nonNull)
                .toList();

        return ApiResponse.success(products);
    }

    /**
     * GET /api/recommendations/home
     * Returns general recommendations for the homepage (top-confidence rules, deduplicated).
     * Does NOT require authentication — public endpoint.
     */
    @GetMapping({"/recommendations/home", "/public/recommendations/home", "/products/recommendations/home"})
    public ApiResponse<List<ProductResponse>> getHomeRecommendations(
            @RequestParam(defaultValue = "8") int limit
    ) {
        try {
            List<ProductRecommendationRepository.RecommendationLite> lite =
                recommendationRepository.findHomeRecommendationsLite(PageRequest.of(0, Math.max(limit, 0)));
            List<UUID> topIds = lite.stream()
                .map(ProductRecommendationRepository.RecommendationLite::getRecommendedProductId)
                .filter(Objects::nonNull)
                .toList();

            if (topIds.isEmpty()) {
                return ApiResponse.success(List.of());
            }

            List<ProductResponse> products = topIds.stream()
                    .map(id -> {
                        try {
                            return productService.getProductById(id.toString());
                        } catch (Exception ignored) {
                            return null;
                        }
                    })
                    .filter(Objects::nonNull)
                    .toList();

            return ApiResponse.success(products);
        } catch (Exception ex) {
            log.error("Failed to load home recommendations", ex);
            return ApiResponse.success(List.of());
        }
    }

    /**
     * GET /api/recommendations/personalized
     * Personalized recommendations: If user is authenticated, uses FP-Growth (orders) + Views;
     * if guest or empty history, seamlessly falls back to trending home recommendations.
     */
    @GetMapping({"/recommendations/personalized", "/public/recommendations/personalized"})
    public ApiResponse<List<ProductResponse>> getPersonalizedRecommendations(
            @RequestParam(defaultValue = "8") int limit
    ) {
        try {
            UUID currentUserId = null;
            try {
                currentUserId = accessControlService.getCurrentUserId();
            } catch (Exception ignored) {}

            if (currentUserId != null && enhancedRecommendationService != null) {
                List<EnhancedRecommendationService.ScoredProduct> scored =
                        enhancedRecommendationService.getPersonalizedRecommendations(currentUserId, limit);
                if (scored != null && !scored.isEmpty()) {
                    List<ProductResponse> products = scored.stream()
                            .map(sp -> {
                                try {
                                    return productService.getProductById(sp.productId().toString());
                                } catch (Exception e) {
                                    return null;
                                }
                            })
                            .filter(Objects::nonNull)
                            .toList();
                    if (!products.isEmpty()) {
                        return ApiResponse.success("Personalized recommendations", products);
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Personalized recommendations fallback triggered: {}", e.getMessage());
        }

        // Seamless fallback for guest or users without enough interactions
        return getHomeRecommendations(limit);
    }
}
