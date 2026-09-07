package com.example.recommendation.service;

import com.example.product.entity.ProductView;
import com.example.product.repository.ProductViewRepository;
import com.example.product.repository.ProductRepository;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Enhanced Recommendation Service combining:
 * 1. FP-Growth algorithm (frequently bought together from orders)
 * 2. User behavior analysis (products viewed together)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EnhancedRecommendationService {

    private final TransactionRepository transactionRepository;
    private final ProductRecommendationRepository recommendationRepository;
    private final ProductViewRepository productViewRepository;
    private final ProductRepository productRepository;

    // Weights for combining different recommendation sources
    private static final double ORDER_WEIGHT = 0.7;
    private static final double VIEW_WEIGHT = 0.3;

    @Value("${app.recommendation.min-support:2}")
    private int minSupport;

    @Value("${app.recommendation.min-confidence:0.1}")
    private double minConfidence;

    @Value("${app.recommendation.min-co-views:3}")
    private int minCoViews;

    /**
     * Get personalized recommendations for a user
     * Combines:
     * - FP-Growth (frequently bought together) from user's order history
     * - Product views (browsing behavior)
     * - Trending products as fallback
     */
    @Transactional(readOnly = true)
    public List<ScoredProduct> getPersonalizedRecommendations(UUID userId, int limit) {
        if (userId == null) {
            return List.of();
        }

        Map<UUID, Double> productScores = new HashMap<>();

        // 1. Get products from user's orders (FP-Growth based)
        Set<UUID> orderedProductIds = new HashSet<>();
        try {
            List<Object[]> orderTransactions = transactionRepository.findByUserId(userId);
            for (Object[] row : orderTransactions) {
                if (row.length > 1 && row[1] != null) {
                    orderedProductIds.add((UUID) row[1]);
                }
            }
        } catch (Exception e) {
            log.warn("Could not fetch order transactions: {}", e.getMessage());
        }

        // Get recommendations based on ordered products
        for (UUID productId : orderedProductIds) {
            try {
                List<ProductRecommendation> recs = recommendationRepository
                        .findTop4ByProductIdOrderByConfidenceDesc(productId);
                for (ProductRecommendation rec : recs) {
                    double currentScore = productScores.getOrDefault(rec.getRecommendedProductId(), 0.0);
                    productScores.put(rec.getRecommendedProductId(),
                            currentScore + (rec.getConfidence() * ORDER_WEIGHT));
                }
            } catch (Exception e) {
                log.warn("Could not get recommendations for product {}: {}", productId, e.getMessage());
            }
        }

        // 2. Get products from user's views (behavior based)
        Map<UUID, Integer> viewCounts = new HashMap<>();
        try {
            List<ProductView> userViews = productViewRepository.findByUserId(userId);
            for (ProductView view : userViews) {
                if (view.getProduct() != null) {
                    UUID productId = view.getProduct().getId();
                    viewCounts.merge(productId, 1, Integer::sum);
                }
            }

            // Get recommendations based on viewed products
            for (UUID viewedProductId : viewCounts.keySet()) {
                List<ProductRecommendation> recs = recommendationRepository
                        .findTop4ByProductIdOrderByConfidenceDesc(viewedProductId);
                for (ProductRecommendation rec : recs) {
                    double viewScore = Math.min((viewCounts.getOrDefault(viewedProductId, 1) * 1.0) / 100.0, 1.0);
                    double currentScore = productScores.getOrDefault(rec.getRecommendedProductId(), 0.0);
                    productScores.put(rec.getRecommendedProductId(),
                            currentScore + (rec.getConfidence() * VIEW_WEIGHT * viewScore));
                }
            }
        } catch (Exception e) {
            log.warn("Could not process user views: {}", e.getMessage());
        }

        // 3. Remove products user already purchased or viewed
        for (UUID purchasedId : orderedProductIds) {
            productScores.remove(purchasedId);
        }
        for (UUID viewedId : viewCounts.keySet()) {
            productScores.remove(viewedId);
        }

        // 4. Sort by score and take top results
        List<ScoredProduct> scoredProducts = new ArrayList<>(productScores.entrySet().stream()
                .map(entry -> new ScoredProduct(entry.getKey(), entry.getValue()))
                .sorted((a, b) -> Double.compare(b.score(), a.score()))
                .limit(limit)
            .toList());

        // 5. If not enough recommendations, add trending products
        if (scoredProducts.size() < limit) {
            try {
                List<Object[]> trending = productViewRepository.findTrendingProducts(
                        java.time.LocalDateTime.now().minusDays(7));
                for (Object[] row : trending) {
                    UUID trendingId = (UUID) row[0];
                    if (!productScores.containsKey(trendingId) &&
                        !orderedProductIds.contains(trendingId) &&
                        !viewCounts.containsKey(trendingId)) {
                        scoredProducts.add(new ScoredProduct(trendingId, 0.1));
                        if (scoredProducts.size() >= limit) break;
                    }
                }
            } catch (Exception e) {
                log.warn("Could not fetch trending products: {}", e.getMessage());
            }
        }

        return scoredProducts;
    }

    /**
     * Main mining method combining order data and user behavior
     */
    @Transactional
    public int runMining() {
        return runMining(minSupport, minConfidence, minCoViews);
    }

    @Transactional
    public int runMining(Integer minSupportOverride, Double minConfidenceOverride, Integer minCoViewsOverride) {
        int effectiveMinSupport = normalizeMinSupport(minSupportOverride);
        double effectiveMinConfidence = normalizeMinConfidence(minConfidenceOverride);
        int effectiveMinCoViews = normalizeMinCoViews(minCoViewsOverride);

        // Refresh rules each run to avoid duplicate/stale recommendations.
        recommendationRepository.deleteAllInBatch();

        int orderBasedCount = mineFromOrders(effectiveMinSupport, effectiveMinConfidence);
        int behaviorBasedCount = mineFromUserBehavior(effectiveMinCoViews, effectiveMinConfidence);

        log.info("Recommendation mining complete: {} order-based, {} behavior-based (minSupport={}, minConfidence={}, minCoViews={})",
                orderBasedCount, behaviorBasedCount, effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);

        return orderBasedCount + behaviorBasedCount;
    }

    /**
     * Original FP-Growth implementation from orders
     */
    @Transactional
    public int mineFromOrders(int effectiveMinSupport, double effectiveMinConfidence) {
        List<Object[]> rows = transactionRepository.findAllTransactions();

        Map<UUID, Set<UUID>> orders = new HashMap<>();
        for (Object[] row : rows) {
            UUID orderId = (UUID) row[0];
            UUID productId = (UUID) row[1];
            orders.computeIfAbsent(orderId, ignored -> new HashSet<>()).add(productId);
        }

        Map<UUID, Integer> productCount = new HashMap<>();
        Map<PairKey, Integer> pairCount = new HashMap<>();

        for (Set<UUID> products : orders.values()) {
            if (products.size() < 2) {
                continue;
            }

            for (UUID productId : products) {
                productCount.merge(productId, 1, Integer::sum);
            }

            List<UUID> productList = new ArrayList<>(products);
            productList.sort(UUID::compareTo);

            for (int i = 0; i < productList.size(); i++) {
                for (int j = i + 1; j < productList.size(); j++) {
                    pairCount.merge(new PairKey(productList.get(i), productList.get(j)), 1, Integer::sum);
                }
            }
        }

        List<ProductRecommendation> recommendations = new ArrayList<>();
        for (Map.Entry<PairKey, Integer> entry : pairCount.entrySet()) {
            PairKey pairKey = entry.getKey();
            int pairOccurrences = entry.getValue();

            if (pairOccurrences < effectiveMinSupport) {
                continue;
            }

            addRecommendation(recommendations, pairKey.left(), pairKey.right(), pairOccurrences, productCount, effectiveMinConfidence);
            addRecommendation(recommendations, pairKey.right(), pairKey.left(), pairOccurrences, productCount, effectiveMinConfidence);
        }

        recommendationRepository.saveAll(recommendations);
        return recommendations.size();
    }

    /**
     * Mine recommendations from user browsing behavior (ProductView).
     * Uses pagination to avoid loading all rows into memory at once.
     */
    @Transactional
    public int mineFromUserBehavior(int effectiveMinCoViews, double effectiveMinConfidence) {
        LocalDateTime thirtyDaysAgo = java.time.LocalDateTime.now().minusDays(30);

        // Aggregate into in-memory maps using paginated queries
        Map<UUID, Set<UUID>> userViews = new HashMap<>();
        Map<UUID, Integer> productViewCount = new HashMap<>();

        long total = productViewRepository.countByViewedAtAfter(thirtyDaysAgo);
        int pageSize = 2000;
        int pages = (int) Math.ceil((double) total / pageSize);

        log.debug("Mining behavior from ~{} ProductView rows in {} pages", total, pages);

        for (int page = 0; page < pages; page++) {
            List<ProductView> pageViews = productViewRepository
                    .findRecentViewsForMining(thirtyDaysAgo, PageRequest.of(page, pageSize));
            for (ProductView pv : pageViews) {
                if (pv.getUser() != null && pv.getProduct() != null) {
                    UUID userId  = pv.getUser().getId();
                    UUID productId = pv.getProduct().getId();
                    userViews.computeIfAbsent(userId, ignored -> new HashSet<>()).add(productId);
                    productViewCount.merge(productId, 1, Integer::sum);
                }
            }
        }

        // Build co-viewed pairs
        Map<PairKey, Integer> viewPairCount = new HashMap<>();
        for (Set<UUID> products : userViews.values()) {
            if (products.size() < 2) continue;
            List<UUID> productList = new ArrayList<>(products);
            productList.sort(UUID::compareTo);
            for (int i = 0; i < productList.size(); i++) {
                for (int j = i + 1; j < productList.size(); j++) {
                    viewPairCount.merge(new PairKey(productList.get(i), productList.get(j)), 1, Integer::sum);
                }
            }
        }

        List<ProductRecommendation> recommendations = new ArrayList<>();
        for (Map.Entry<PairKey, Integer> entry : viewPairCount.entrySet()) {
            if (entry.getValue() < effectiveMinCoViews) continue;
            PairKey pairKey = entry.getKey();
            int pairOccurrences = entry.getValue();
            addBehaviorRecommendation(recommendations, pairKey.left(),  pairKey.right(), pairOccurrences, productViewCount, effectiveMinConfidence);
            addBehaviorRecommendation(recommendations, pairKey.right(), pairKey.left(), pairOccurrences, productViewCount, effectiveMinConfidence);
        }

        recommendationRepository.saveAll(recommendations);
        return recommendations.size();
    }

    private void addRecommendation(
            List<ProductRecommendation> recommendations,
            UUID baseProductId,
            UUID recommendedProductId,
            int pairOccurrences,
                Map<UUID, Integer> productCount,
                double effectiveMinConfidence
    ) {
        Integer baseCount = productCount.get(baseProductId);
        if (baseCount == null || baseCount == 0) {
            return;
        }

        ProductRecommendation recommendation = ProductRecommendation.builder()
                .productId(baseProductId)
                .recommendedProductId(recommendedProductId)
                .confidence((double) pairOccurrences / baseCount)
                .lift(1.0)
                .source("ORDER")
                .build();

        if (recommendation.getConfidence() < effectiveMinConfidence) {
            return;
        }
        recommendations.add(recommendation);
    }

    private void addBehaviorRecommendation(
            List<ProductRecommendation> recommendations,
            UUID baseProductId,
            UUID recommendedProductId,
            int pairOccurrences,
                Map<UUID, Integer> productCount,
                double effectiveMinConfidence
    ) {
        Integer baseCount = productCount.get(baseProductId);
        if (baseCount == null || baseCount == 0) {
            return;
        }

        ProductRecommendation recommendation = ProductRecommendation.builder()
                .productId(baseProductId)
                .recommendedProductId(recommendedProductId)
                .confidence((double) pairOccurrences / baseCount)
                .lift(1.0)
                .source("BEHAVIOR")
                .build();

        if (recommendation.getConfidence() < effectiveMinConfidence) {
            return;
        }
        recommendations.add(recommendation);
    }

    private int normalizeMinSupport(Integer value) {
        if (value == null || value < 1) {
            return minSupport;
        }
        return value;
    }

    private double normalizeMinConfidence(Double value) {
        if (value == null || value <= 0 || value > 1) {
            return minConfidence;
        }
        return value;
    }

    private int normalizeMinCoViews(Integer value) {
        if (value == null || value < 1) {
            return minCoViews;
        }
        return value;
    }

    private record PairKey(UUID left, UUID right) {}

    public record ScoredProduct(UUID productId, double score) {}
}
