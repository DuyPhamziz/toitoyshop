package com.example.recommendation.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.dto.ProductResponse;
import com.example.product.service.ProductService;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.security.AccessControlService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Controller for personalized recommendations
 * GET /api/recommendations/me - Get personalized recommendations for current user
 */
@RestController
@RequestMapping("/recommendations")
@RequiredArgsConstructor
public class PersonalRecommendationController {

    private final EnhancedRecommendationService recommendationService;
    private final ProductService productService;
    private final AccessControlService accessControlService;

    /**
     * GET /api/recommendations/me
     * Get personalized recommendations for the logged-in user
     * Combines FP-Growth (orders) + Product views + Trending
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<ProductResponse>> getMyRecommendations(
            @RequestParam(defaultValue = "10") int limit) {

        UUID userId = accessControlService.getCurrentUserId();

        List<EnhancedRecommendationService.ScoredProduct> scoredProducts =
                recommendationService.getPersonalizedRecommendations(userId, limit);

        List<ProductResponse> products = scoredProducts.stream()
                .map(sp -> {
                    try {
                        return productService.getProductById(sp.productId().toString());
                    } catch (Exception e) {
                        return null;
                    }
                })
                .filter(p -> p != null)
                .toList();

        return ApiResponse.success("Personalized recommendations", products);
    }
}
