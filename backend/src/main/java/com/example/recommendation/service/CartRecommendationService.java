package com.example.recommendation.service;

import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.repository.ProductRecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Dịch vụ gợi ý sản phẩm dựa trên giỏ hàng hiện tại.
 *
 * Khi người dùng đặt một sản phẩm vào giỏ, hệ thống sẽ:
 * 1. Tìm tất cả sản phẩm đang có trong giỏ
 * 2. Lookup các luật FP-Growth cho từng sản phẩm trong giỏ
 * 3. Tổng hợp điểm confidence để rank sản phẩm gợi ý
 * 4. Loại bỏ sản phẩm đã có trong giỏ
 * 5. Trả về danh sách gợi ý đã được sắp xếp theo điểm
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CartRecommendationService {

    private final ProductRecommendationRepository recommendationRepository;
    private final ProductRepository productRepository;

    /**
     * Lấy gợi ý dựa trên các sản phẩm trong giỏ hàng.
     *
     * @param cartProductIds Danh sách product IDs đang có trong giỏ hàng
     * @param limit Số lượng gợi ý tối đa trả về
     * @return Danh sách sản phẩm được gợi ý, đã sắp xếp theo điểm confidence giảm dần
     */
    @Transactional(readOnly = true)
    public List<Product> getRecommendationsForCart(List<UUID> cartProductIds, int limit) {
        if (cartProductIds == null || cartProductIds.isEmpty()) {
            return Collections.emptyList();
        }

        // Loại bỏ null/duplicate
        List<UUID> validCartIds = cartProductIds.stream()
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        if (validCartIds.isEmpty()) {
            return Collections.emptyList();
        }

        // Map để tổng hợp điểm số: recommendedProductId -> totalScore
        Map<UUID, Double> productScores = new HashMap<>();

        // Với mỗi sản phẩm trong giỏ, tìm các luật liên quan
        for (UUID cartProductId : validCartIds) {
            try {
                List<ProductRecommendation> rules =
                        recommendationRepository.findTopByProductIdOrderByConfidenceDesc(cartProductId);

                for (ProductRecommendation rule : rules) {
                    UUID recommendedId = rule.getRecommendedProductId();

                    // Bỏ qua sản phẩm đã có trong giỏ
                    if (validCartIds.contains(recommendedId)) {
                        continue;
                    }

                    // Cộng dồn điểm confidence
                    double currentScore = productScores.getOrDefault(recommendedId, 0.0);
                    productScores.put(recommendedId, currentScore + rule.getConfidence());
                }
            } catch (Exception e) {
                log.warn("Could not get recommendations for cart product {}: {}", cartProductId, e.getMessage());
            }
        }

        if (productScores.isEmpty()) {
            log.debug("No cart recommendations found for products: {}", validCartIds);
            return Collections.emptyList();
        }

        // Sắp xếp theo điểm giảm dần và lấy top N
        List<UUID> topRecommendedIds = productScores.entrySet().stream()
                .sorted((e1, e2) -> Double.compare(e2.getValue(), e1.getValue()))
                .limit(limit)
                .map(Map.Entry::getKey)
                .toList();

        // Load sản phẩm từ database
        List<Product> recommendedProducts = productRepository.findAllById(topRecommendedIds);

        // Giữ đúng thứ tự đã sort
        Map<UUID, Product> productMap = recommendedProducts.stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

        return topRecommendedIds.stream()
                .map(productMap::get)
                .filter(Objects::nonNull)
                .toList();
    }

    /**
     * Lấy gợi ý dựa trên một sản phẩm vừa được thêm vào giỏ.
     * Trả thêm gợi ý kết hợp với sản phẩm mới và giỏ hiện tại.
     *
     * @param newProductId Product ID vừa được thêm
     * @param cartProductIds Danh sách product IDs trong giỏ (bao gồm cả newProductId)
     * @param limit Số lượng gợi ý tối đa
     * @return Danh sách sản phẩm gợi ý
     */
    @Transactional(readOnly = true)
    public List<Product> getRecommendationsOnAddToCart(UUID newProductId, List<UUID> cartProductIds, int limit) {
        if (cartProductIds == null || cartProductIds.isEmpty()) {
            return getRecommendationsForCart(
                    newProductId != null ? List.of(newProductId) : Collections.emptyList(),
                    limit
            );
        }

        List<UUID> validIds = cartProductIds.stream()
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        return getRecommendationsForCart(validIds, limit);
    }
}
