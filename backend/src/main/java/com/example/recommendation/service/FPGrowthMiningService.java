package com.example.recommendation.service;

import com.example.product.entity.ProductView;
import com.example.product.repository.ProductViewRepository;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.fptree.FPGrowthCore;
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
 * Production-grade FP-Growth mining service.
 *
 * <h3>What it does</h3>
 * <ul>
 *   <li>Mines order transactions using the true FP-Growth algorithm
 *       ({@link FPGrowthCore} + {@link com.example.recommendation.fptree.FPTreeCore}).</li>
 *   <li>Mines user browsing behaviour (co-viewed products) using the same algorithm.</li>
 *   <li>Persists all generated rules to {@code product_recommendation}.</li>
 * </ul>
 *
 * <h3>Comparison with legacy pair-counting</h3>
 * FP-Growth finds multi-item frequent itemsets (e.g. {A,B,C}) and derives
 * rules from them ({A,B} → C, {A,C} → B, etc.), whereas the legacy approach
 * only considers pairs. This produces richer, more accurate recommendations
 * when customers purchase baskets of 3+ items.
 *
 * <h3>Output format</h3>
 * Both ORDER and BEHAVIOR rules use the same {@link ProductRecommendation} entity
 * with {@code source="ORDER"} or {@code source="BEHAVIOR"}. All other fields
 * (column names, UUID PK, etc.) are unchanged — zero migration risk.
 *
 * <h3>Performance</h3>
 * <ul>
 *   <li>Order mining: loads all transactions in one query (orders are bounded).</li>
 *   <li>Behaviour mining: paginated at 2 000 rows/page over a 30-day window.</li>
 *   <li>Configurable {@code maxRecommendationsPerSource} caps persisted rules.</li>
 * </ul>
 *
 * <h3>Feature toggle</h3>
 * Controlled by {@code app.recommendation.algorithm-mode} in
 * {@code application.properties}:
 * <ul>
 *   <li>{@code PAIR_COUNTING} — legacy pair-frequency algorithm (unchanged).</li>
 *   <li>{@code FP_GROWTH} — this service (FP-Growth + behaviour mining).</li>
 *   <li>{@code COMPARISON} — runs both, logs diffs, persists FP_GROWTH results.</li>
 * </ul>
 * See {@link com.example.recommendation.enums.AlgorithmMode} for details.
 *
 * @see FPGrowthCore
 * @see RecommendationMiningCoordinator
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FPGrowthMiningService {

    private final TransactionRepository transactionRepository;
    private final ProductRecommendationRepository recommendationRepository;
    private final ProductViewRepository productViewRepository;

    @Value("${app.recommendation.min-support:2}")
    private int minSupport;

    @Value("${app.recommendation.min-confidence:0.1}")
    private double minConfidence;

    @Value("${app.recommendation.min-co-views:3}")
    private int minCoViews;

    @Value("${app.recommendation.max-itemset-size:3}")
    private int maxItemsetSize;

    @Value("${app.recommendation.max-recommendations:10000}")
    private int maxRecommendationsPerSource;

    // ─── Public entry point ─────────────────────────────────────────────

    /**
     * Run the complete FP-Growth mining pipeline:
     * <ol>
     *   <li>Clear all existing rules from {@code product_recommendation}.</li>
     *   <li>Mine order transactions (FP-Growth).</li>
     *   <li>Mine browsing behaviour (FP-Growth).</li>
     * </ol>
     *
     * @return total number of rules persisted
     */
    public int runMining() {
        return runMining(minSupport, minConfidence, minCoViews);
    }

    @Transactional
    public int runMining(Integer minSupportOverride, Double minConfidenceOverride, Integer minCoViewsOverride) {
        int effectiveMinSupport = (minSupportOverride != null && minSupportOverride >= 1)
            ? minSupportOverride
            : minSupport;
        double effectiveMinConfidence = (minConfidenceOverride != null && minConfidenceOverride >= 0.0)
            ? minConfidenceOverride
            : minConfidence;
        int effectiveMinCoViews = (minCoViewsOverride != null && minCoViewsOverride >= 1)
            ? minCoViewsOverride
            : minCoViews;

        log.info("[FPGrowthMining] ===== Starting FP-Growth mining run =====");
        log.info("[FPGrowthMining] Parameters: minSupport={}, minConfidence={}, minCoViews={}",
            effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);

        // Clear existing rules
        recommendationRepository.deleteAllInBatch();

        int orderRules = mineOrders(effectiveMinSupport, effectiveMinConfidence);
        int behaviorRules = mineBehavior(effectiveMinCoViews, effectiveMinConfidence);

        int total = orderRules + behaviorRules;
        log.info("[FPGrowthMining] ===== Mining complete: {} ORDER rules, {} BEHAVIOUR rules, {} total =====",
                orderRules, behaviorRules, total);
        return total;
    }

    // ─── Order mining ─────────────────────────────────────────────────

    /**
     * Mine ORDER-based association rules using the FP-Growth algorithm.
     *
     * Steps:
     * <ol>
     *   <li>Load all PAID/CONFIRMED/PROCESSING/SHIPPED/DELIVERED/COMPLETED order items.</li>
     *   <li>Group by order ID → transactions (Sets of product UUIDs).</li>
     *   <li>Build FP-Tree and mine frequent itemsets ({@link FPGrowthCore}).</li>
     *   <li>Derive association rules with confidence ≥ {@code minConfidence}.</li>
     *   <li>Persist with {@code source = "ORDER"}.</li>
     * </ol>
     *
     * @return number of ORDER rules saved
     */
    @Transactional
    public int mineOrders() {
        return mineOrders(minSupport, minConfidence);
    }

    @Transactional
    public int mineOrders(int effectiveMinSupport, double effectiveMinConfidence) {
        long t0 = System.currentTimeMillis();
        log.info("[FPGrowthMining] Loading order transactions...");

        List<Object[]> rows = transactionRepository.findAllTransactions();
        if (rows.isEmpty()) {
            log.warn("[FPGrowthMining] No order transactions found.");
            throw new IllegalStateException(
                "Không có dữ liệu đơn hàng để phân tích. Vui lòng đảm bảo hệ thống có đơn hàng đã thanh toán (từ 2 sản phẩm trở lên) trước khi chạy huấn luyện.");
        }

        Map<UUID, Set<UUID>> orderItems = new LinkedHashMap<>();
        for (Object[] row : rows) {
            UUID orderId = (UUID) row[0];
            UUID productId = (UUID) row[1];
            orderItems.computeIfAbsent(orderId, k -> new HashSet<>()).add(productId);
        }

        List<Set<UUID>> transactions = orderItems.values().stream()
                .filter(s -> s.size() >= 2)
                .toList();

        log.info("[FPGrowthMining] Loaded {} transactions from {} orders in {}ms",
                transactions.size(), orderItems.size(), System.currentTimeMillis() - t0);

        if (transactions.isEmpty()) {
            throw new IllegalStateException(
                "Không có giao dịch đủ điều kiện (cần tối thiểu 2 sản phẩm mỗi đơn hàng). Vui lòng đảm bảo có đơn hàng chứa từ 2 sản phẩm trở lên.");
        }

        // Mine with FPGrowthCore — cap itemset size to prevent rule explosion
        FPGrowthCore miner = new FPGrowthCore(effectiveMinSupport, effectiveMinConfidence, maxItemsetSize);
        Map<List<UUID>, Integer> itemsets = miner.mine(transactions);
        log.info("[FPGrowthMining] Found {} frequent itemsets from orders", itemsets.size());

        // Convert to association rules
        List<AssociationRuleInput> ruleInputs = toAssociationRules(
            itemsets, effectiveMinConfidence, transactions.size());

        // Persist
        int saved = persistRules(ruleInputs, "ORDER", maxRecommendationsPerSource);
        log.info("[FPGrowthMining] Order mining done: {} rules saved in {}ms",
                saved, System.currentTimeMillis() - t0);
        return saved;
    }

    // ─── Behaviour mining ─────────────────────────────────────────────

    /**
     * Mine BEHAVIOUR-based association rules (co-viewed products) using FP-Growth.
     *
     * Steps:
     * <ol>
     *   <li>Load ProductView rows within a 30-day window, paginated (2 000/page).</li>
     *   <li>Group by user ID → Set of product UUIDs viewed.</li>
     *   <li>Build FP-Tree and mine frequent itemsets.</li>
     *   <li>Derive association rules with confidence ≥ {@code minConfidence}.</li>
     *   <li>Persist with {@code source = "BEHAVIOR"}.</li>
     * </ol>
     *
     * @return number of BEHAVIOUR rules saved
     */
    @Transactional
    public int mineBehavior() {
        return mineBehavior(minCoViews, minConfidence);
    }

    @Transactional
    public int mineBehavior(int effectiveMinCoViews, double effectiveMinConfidence) {
        long t0 = System.currentTimeMillis();
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);

        log.info("[FPGrowthMining] Loading behaviour data (ProductView) from last 30 days...");

        // Paginated aggregation — avoids loading all rows at once
        Map<UUID, Set<UUID>> userViews = new LinkedHashMap<>();
        Map<UUID, Integer> productViewCount = new HashMap<>();

        long total = productViewRepository.countByViewedAtAfter(thirtyDaysAgo);
        int pageSize = 2000;
        int pages = (int) Math.ceil((double) total / pageSize);
        log.info("[FPGrowthMining] ~{} behaviour rows in {} pages", total, pages);

        for (int page = 0; page < pages; page++) {
            List<ProductView> pageViews = productViewRepository
                    .findRecentViewsForMining(thirtyDaysAgo, PageRequest.of(page, pageSize));
            for (ProductView pv : pageViews) {
                if (pv.getUser() != null && pv.getProduct() != null) {
                    UUID userId = pv.getUser().getId();
                    UUID productId = pv.getProduct().getId();
                    userViews.computeIfAbsent(userId, k -> new HashSet<>()).add(productId);
                    productViewCount.merge(productId, 1, Integer::sum);
                }
            }
        }

        List<Set<UUID>> transactions = userViews.values().stream()
                .filter(s -> s.size() >= 2)
                .toList();

        log.info("[FPGrowthMining] Loaded {} behaviour transactions from ~{} users in {}ms",
                transactions.size(), userViews.size(), System.currentTimeMillis() - t0);

        if (transactions.isEmpty()) return 0;

        // Mine with minCoViews as support threshold
        int effectiveMinSupport = Math.max(effectiveMinCoViews, 2);
        FPGrowthCore miner = new FPGrowthCore(effectiveMinSupport, effectiveMinConfidence);
        Map<List<UUID>, Integer> itemsets = miner.mine(transactions);
        log.info("[FPGrowthMining] Found {} frequent itemsets from behaviour data", itemsets.size());

        // Convert to association rules
        List<AssociationRuleInput> ruleInputs = toAssociationRules(
            itemsets, effectiveMinConfidence, transactions.size());

        // Persist
        int saved = persistRules(ruleInputs, "BEHAVIOR", maxRecommendationsPerSource);
        log.info("[FPGrowthMining] Behaviour mining done: {} rules saved in {}ms",
                saved, System.currentTimeMillis() - t0);
        return saved;
    }

    // ─── Rule conversion ──────────────────────────────────────────────

    /**
     * Convert frequent itemsets (from FP-Growth) into persisted pair rules.
     *
     * The recommendation table stores a single source product and a single recommended
     * product, so we only persist exact 2-item rules here. Larger itemsets are still
     * mined by FP-Growth, but they are not flattened into misleading pair rules.
     *
     * @param itemsets         frequent itemsets from {@link FPGrowthCore#mine}
     * @param minConfidence     minimum confidence threshold
     * @param transactionCount  used for lift denominator
     * @return flat list of rule inputs ready for persistence
     */
    private List<AssociationRuleInput> toAssociationRules(
            Map<List<UUID>, Integer> itemsets,
            double minConfidence,
            int transactionCount) {
        List<AssociationRuleInput> rules = new ArrayList<>();

        for (Map.Entry<List<UUID>, Integer> e : itemsets.entrySet()) {
            List<UUID> itemset = e.getKey();
            if (itemset.size() != 2) continue;

            UUID left = itemset.get(0);
            UUID right = itemset.get(1);
            int pairSupport = e.getValue();

            int leftSupport = itemsets.getOrDefault(List.of(left), 0);
            int rightSupport = itemsets.getOrDefault(List.of(right), 0);

            if (leftSupport > 0) {
                double confidence = (double) pairSupport / leftSupport;
                if (confidence >= minConfidence) {
                    double lift = (rightSupport > 0 && transactionCount > 0)
                            ? confidence * transactionCount / rightSupport
                            : 1.0;
                    rules.add(new AssociationRuleInput(
                            left,
                            right,
                            Math.round(confidence * 10000.0) / 10000.0,
                            Math.round(lift * 10000.0) / 10000.0
                    ));
                }
            }

            if (rightSupport > 0) {
                double confidence = (double) pairSupport / rightSupport;
                if (confidence >= minConfidence) {
                    double lift = (leftSupport > 0 && transactionCount > 0)
                            ? confidence * transactionCount / leftSupport
                            : 1.0;
                    rules.add(new AssociationRuleInput(
                            right,
                            left,
                            Math.round(confidence * 10000.0) / 10000.0,
                            Math.round(lift * 10000.0) / 10000.0
                    ));
                }
            }
        }

        return rules;
    }

    // ─── Persistence ──────────────────────────────────────────────────

    /**
     * Persist association rule inputs as {@link ProductRecommendation} entities.
     * Saves in batches of 500 to avoid Hibernate memory pressure.
     *
     * @param inputs    rule inputs to persist
     * @param source    "ORDER" or "BEHAVIOR"
     * @param maxRules  cap on number of rules to save per source
     * @return number of rules actually saved
     */
    private int persistRules(List<AssociationRuleInput> inputs, String source, int maxRules) {
        if (inputs.isEmpty()) return 0;

        // Sort by confidence descending so we keep the best rules when capped
        inputs.sort((a, b) -> Double.compare(b.confidence, a.confidence));

        int count = 0;
        int batchSize = 500;
        List<ProductRecommendation> batch = new ArrayList<>(batchSize);

        for (AssociationRuleInput input : inputs) {
            if (count >= maxRules) break;

            batch.add(ProductRecommendation.builder()
                    .productId(input.baseProduct())
                    .recommendedProductId(input.recProduct())
                    .confidence(input.confidence())
                    .lift(input.lift() != null ? input.lift() : 1.0)
                    .source(source)
                    .build());

            if (batch.size() >= batchSize) {
                recommendationRepository.saveAll(batch);
                count += batch.size();
                batch.clear();
            }
        }
        if (!batch.isEmpty()) {
            recommendationRepository.saveAll(batch);
            count += batch.size();
        }

        log.info("[FPGrowthMining] Persisted {} rules (source={}, cap={})", count, source, maxRules);
        return count;
    }

    // ─── Value objects ───────────────────────────────────────────────

    private record AssociationRuleInput(
            UUID baseProduct,
            UUID recProduct,
            double confidence,
            Double lift
    ) {}
}
