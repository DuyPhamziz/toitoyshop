package com.example.recommendation.controller;

import com.example.cart.dto.CartResponse;
import com.example.cart.entity.Cart;
import com.example.cart.entity.CartItem;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.cart.service.CartService;
import com.example.common.dto.ApiResponse;
import com.example.product.service.ProductService;
import com.example.product.dto.ProductResponse;
import com.example.recommendation.service.CartRecommendationService;
import com.example.security.AccessControlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Controller cho chức năng gợi ý sản phẩm dựa trên giỏ hàng.
 *
 * API:
 * - POST /api/recommendations/cart  → Gợi ý dựa trên giỏ hàng (body: { cartProductIds: [...] })
 * - GET  /api/recommendations/cart  → Gợi ý cho người dùng đã đăng nhập (tự động lấy giỏ)
 */
@RestController
@RequestMapping("/recommendations")
@RequiredArgsConstructor
@Slf4j
public class CartRecommendationController {

    private final CartRecommendationService cartRecommendationService;
    private final CartService cartService;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final AccessControlService accessControlService;
    private final ProductService productService;

    /**
     * POST /api/recommendations/cart
     * Gợi ý sản phẩm dựa trên danh sách product IDs trong giỏ.
     * Body: { "cartProductIds": ["uuid1", "uuid2", ...] }
     */
    @PostMapping("/cart")
    public ApiResponse<List<ProductResponse>> getCartRecommendations(
            @RequestBody Map<String, Object> body
    ) {
        try {
            @SuppressWarnings("unchecked")
            List<String> rawIds = (List<String>) body.get("cartProductIds");

            if (rawIds == null || rawIds.isEmpty()) {
                return ApiResponse.success("Cart is empty, no recommendations.", List.of());
            }

            List<UUID> cartProductIds = rawIds.stream()
                    .map(id -> {
                        try {
                            return UUID.fromString(String.valueOf(id));
                        } catch (Exception e) {
                            return null;
                        }
                    })
                    .filter(Objects::nonNull)
                    .distinct()
                    .toList();

            if (cartProductIds.isEmpty()) {
                return ApiResponse.success("No valid product IDs in cart.", List.of());
            }

            var recommendedProducts =
                    cartRecommendationService.getRecommendationsForCart(cartProductIds, 8);

            List<ProductResponse> responses = recommendedProducts.stream()
                    .map(this::toProductResponse)
                    .filter(Objects::nonNull)
                    .toList();

            return ApiResponse.success(
                    String.format("Found %d recommendations for cart.", responses.size()),
                    responses
            );
        } catch (Exception e) {
            log.error("Failed to get cart recommendations", e);
            return ApiResponse.success("Failed to get cart recommendations.", List.of());
        }
    }

    /**
     * GET /api/recommendations/cart?limit=8
     * Gợi ý cho người dùng đã đăng nhập dựa trên giỏ hàng của họ.
     * Tự động lấy giỏ hàng từ database, resolve variant → product IDs.
     */
    @GetMapping("/cart")
    public ApiResponse<List<ProductResponse>> getCartRecommendationsForCurrentUser(
            @RequestParam(defaultValue = "8") int limit
    ) {
        try {
            UUID userId = accessControlService.getCurrentUserId();

            // Lấy cart từ user
            Optional<Cart> cartOpt = cartRepository.findByUserId(userId);
            if (cartOpt.isEmpty()) {
                return ApiResponse.success("Cart is empty.", List.of());
            }

            Cart cart = cartOpt.get();
            List<CartItem> cartItems = cartItemRepository.findDetailedByCartId(cart.getId());

            if (cartItems.isEmpty()) {
                return ApiResponse.success("Cart is empty.", List.of());
            }

            // Lấy product IDs từ variants trong giỏ
            List<UUID> cartProductIds = cartItems.stream()
                    .map(item -> item.getVariant() != null ? item.getVariant().getProduct().getId() : null)
                    .filter(Objects::nonNull)
                    .distinct()
                    .toList();

            if (cartProductIds.isEmpty()) {
                return ApiResponse.success("No products found in cart.", List.of());
            }

            var recommendedProducts =
                    cartRecommendationService.getRecommendationsForCart(cartProductIds, limit);

            List<ProductResponse> responses = recommendedProducts.stream()
                    .map(this::toProductResponse)
                    .filter(Objects::nonNull)
                    .toList();

            return ApiResponse.success(
                    String.format("Found %d recommendations for your cart.", responses.size()),
                    responses
            );
        } catch (Exception e) {
            log.error("Failed to get cart recommendations for current user", e);
            return ApiResponse.success("Failed to get recommendations.", List.of());
        }
    }

    /**
     * Convert Product entity to minimal ProductResponse DTO.
     */
    private ProductResponse toProductResponse(com.example.product.entity.Product product) {
        if (product == null || product.getId() == null) return null;
        try {
            return productService.getProductById(product.getId().toString());
        } catch (Exception ex) {
            log.warn("Failed to map recommendation product {}", product.getId(), ex);
            return null;
        }
    }
}
