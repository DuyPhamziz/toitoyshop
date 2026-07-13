package com.example.recommendation.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.dto.ProductResponse;
import com.example.product.service.ProductService;
import com.example.recommendation.repository.ProductRecommendationRepository;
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
}
