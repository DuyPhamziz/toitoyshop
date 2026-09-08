package com.example.recommendation.service;

import com.example.product.entity.ProductView;
import com.example.product.repository.ProductViewRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.entity.Product;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.repository.TransactionRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

/**
 * Unified Recommendation Service
 *
 * Combines multiple recommendation strategies:
 * 1. FP-Growth: Association rule mining from order transactions
 * 2. User Behavior: Products viewed together by same user
 * 3. Category Affinity: Products in same category
 *
 * This creates a hybrid recommendation system that provides:
 * - "Frequently bought together" (FP-Growth)
 * - "You may also like" (User behavior + Category)
 * - Personalized recommendations based on user's viewing history
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UnifiedRecommendationService {

    private final TransactionRepository transactionRepository;
    private final ProductRecommendationRepository recommendationRepository;
    private final ProductViewRepository productViewRepository;
    private final ProductRepository productRepository;

    // Configuration weights for hybrid scoring
    private static final double FPGROWTH_WEIGHT = 0.5;
    private static final double BEHAVIOR_WEIGHT = 0.3;
    private static final double CATEGORY_WEIGHT = 0.2;
    private static final double MIN_CONFIDENCE = 0.01; // 1% minimum confidence

    /**
     * Run FP-Growth mining from order transactions
     * This should be called periodically (e.g., daily via cron)
     */
    @Transactional
    public int runFpGrowthMining() {
        log.info("Starting FP-Growth mining...");

        List<Object[]> rows = transactionRepository.findAllTransactions();

        Map<UUID, Set<UUID>> orders = new HashMap<>();
        for (Object[] row : rows) {
            UUID orderId = (UUID) row[0];
            UUID productId = (UUID) row[1];
            orders.computeIfAbsent(orderId, k -> new HashSet<>()).add(productId);
        }

        Map<UUID, Integer> productCount = new HashMap<>();
        Map<PairKey, Integer> pairCount = new HashMap<>();

        // Count products and pairs
        for (Set<UUID> products : orders.values()) {
            if (products.size() < 2) continue;

            for (UUID productId : products) {
                productCount.merge(productId, 1, Integer::sum);
            }

            List<UUID> productList = new ArrayList<>(products);
            productList.sort(UUID::compareTo);

            for (int i = 0; i < productList.size(); i++) {
                for (int j = i + 1; j < productList.size(); j++) {
                    pairCount.merge(
                        new PairKey(productList.get(i), productList.get(j)),
                        1,
                        Integer::sum
                    );
                }
            }
        }

        // Clear old recommendations
        recommendationRepository.deleteAllInBatch();

        // Generate new recommendations
        List<ProductRecommendation> recommendations = new ArrayList<>();
        for (Map.Entry<PairKey, Integer> entry : pairCount.entrySet()) {
            PairKey pairKey = entry.getKey();
            int pairOccurrences = entry.getValue();

            addRecommendation(recommendations, pairKey.left(), pairKey.right(), pairOccurrences, productCount);
            addRecommendation(recommendations, pairKey.right(), pairKey.left(), pairOccurrences, productCount);
        }

        recommendationRepository.saveAll(recommendations);
        log.info("FP-Growth mining complete. Generated {} recommendations", recommendations.size());
        return recommendations.size();
    }

    /**
     * Get product recommendations for a specific product
     * Uses FP-Growth results
     */
    public List<UUID> getRecommendationsForProduct(UUID productId, int limit) {
        return recommendationRepository
            .findTop4ByProductIdOrderByConfidenceDesc(productId)
            .stream()
            .filter(r -> r.getConfidence() >= MIN_CONFIDENCE)
            .sorted((a, b) -> Double.compare(b.getConfidence(), a.getConfidence()))
            .limit(limit)
            .map(ProductRecommendation::getRecommendedProductId)
            .collect(Collectors.toList());
    }

    /**
     * Get personalized recommendations for a user
     * Combines FP-Growth with user's viewing history
     */
    public List<UUID> getPersonalizedRecommendations(UUID userId, int limit) {
        // 1. Get products user has viewed
        List<UUID> viewedProducts = productViewRepository
            .findByUserId(userId)
            .stream()
            .map(pv -> pv.getProduct().getId())
            .distinct()
            .collect(Collectors.toList());

        if (viewedProducts.isEmpty()) {
            // Fallback to popular products or FP-Growth
            return getPopularProducts(limit);
        }

        // 2. Get recommendations based on viewed products
        Map<UUID, Double> scoreMap = new HashMap<>();

        // Add FP-Growth scores
        for (UUID viewedProduct : viewedProducts) {
            List<ProductRecommendation> recs = recommendationRepository.findByProductId(viewedProduct);
            for (ProductRecommendation rec : recs) {
                scoreMap.merge(
                    rec.getRecommendedProductId(),
                    rec.getConfidence() * FPGROWTH_WEIGHT,
                    Double::sum
                );
            }
        }

        // 3. Add behavior-based scores (products viewed by same user around same time)
        addBehaviorBasedScores(userId, viewedProducts, scoreMap);

        // 4. Add category affinity scores
        addCategoryAffinityScores(viewedProducts, scoreMap);

        // 5. Filter out already viewed products and sort by score
        return scoreMap.entrySet().stream()
            .filter(e -> !viewedProducts.contains(e.getKey()))
            .filter(e -> e.getValue() >= MIN_CONFIDENCE)
            .sorted(Map.Entry.<UUID, Double>comparingByValue().reversed())
            .limit(limit)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
    }

    /**
     * Add recommendations based on user behavior (products viewed together)
     */
    private void addBehaviorBasedScores(UUID userId, List<UUID> viewedProducts, Map<UUID, Double> scoreMap) {
        // Get all products viewed by this user grouped by time window
        List<ProductView> allViews = productViewRepository.findByUserId(userId);

        // Group by approximate time (within 1 hour)
        Map<String, List<UUID>> timeGroups = new HashMap<>();
        for (ProductView view : allViews) {
            if (view.getViewedAt() == null) continue;
            String timeKey = view.getViewedAt().toLocalDate().toString();
            timeGroups.computeIfAbsent(timeKey, k -> new ArrayList<>()).add(view.getProduct().getId());
        }

        // For each time group, add co-viewed products
        for (List<UUID> group : timeGroups.values()) {
            for (int i = 0; i < group.size(); i++) {
                for (int j = i + 1; j < group.size(); j++) {
                    UUID productA = group.get(i);
                    UUID productB = group.get(j);

                    // If productA is in viewedProducts, add productB as recommendation
                    if (viewedProducts.contains(productA) && !viewedProducts.contains(productB)) {
                        scoreMap.merge(productB, BEHAVIOR_WEIGHT, Double::sum);
                    }
                    if (viewedProducts.contains(productB) && !viewedProducts.contains(productA)) {
                        scoreMap.merge(productA, BEHAVIOR_WEIGHT, Double::sum);
                    }
                }
            }
        }
    }

    /**
     * Add recommendations based on category affinity
     */
    private void addCategoryAffinityScores(List<UUID> productIds, Map<UUID, Double> scoreMap) {
        List<Product> products = productRepository.findAllById(productIds);

        Set<UUID> categoryIds = products.stream()
            .filter(p -> p.getCategory() != null)
            .map(p -> p.getCategory().getId())
            .collect(Collectors.toSet());

        if (categoryIds.isEmpty()) return;

        // Find products in same categories
        List<Product> categoryProducts = productRepository
            .findAll()
            .stream()
            .filter(p -> p.getCategory() != null && categoryIds.contains(p.getCategory().getId()))
            .filter(p -> !productIds.contains(p.getId()))
            .collect(Collectors.toList());

        // Score by category match count
        Map<UUID, Long> categoryMatchCount = categoryProducts.stream()
            .collect(Collectors.groupingBy(
                p -> p.getCategory().getId(),
                Collectors.counting()
            ));

        for (Product product : categoryProducts) {
            UUID categoryId = product.getCategory().getId();
            long matchCount = categoryMatchCount.getOrDefault(categoryId, 1L);
            double normalizedScore = CATEGORY_WEIGHT * ((double) matchCount / categoryProducts.size());
            scoreMap.merge(product.getId(), normalizedScore, Double::sum);
        }
    }

    /**
     * Fallback: Get popular products when no personalization available
     */
    private List<UUID> getPopularProducts(int limit) {
        // Use most viewed products as popular
        return productViewRepository
            .findAll()
            .stream()
            .collect(Collectors.groupingBy(pv -> pv.getProduct().getId(), Collectors.counting()))
            .entrySet()
            .stream()
            .sorted(Map.Entry.<UUID, Long>comparingByValue().reversed())
            .limit(limit)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
    }

    private void addRecommendation(
            List<ProductRecommendation> recommendations,
            UUID baseProductId,
            UUID recommendedProductId,
            int pairOccurrences,
            Map<UUID, Integer> productCount
    ) {
        Integer baseCount = productCount.get(baseProductId);
        if (baseCount == null || baseCount == 0) return;

        ProductRecommendation recommendation = ProductRecommendation.builder()
            .productId(baseProductId)
            .recommendedProductId(recommendedProductId)
            .confidence((double) pairOccurrences / baseCount)
            .lift(1.0)
            .source("ORDER")
            .build();
        recommendations.add(recommendation);
    }

    /**
     * Get trending products (most viewed in last N days)
     */
    public List<UUID> getTrendingProducts(int days, int limit) {
        // This would ideally use a time-based query
        // For now, use overall view counts
        return getPopularProducts(limit);
    }

    private record PairKey(UUID left, UUID right) {}
}
