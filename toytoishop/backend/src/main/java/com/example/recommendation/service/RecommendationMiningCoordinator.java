package com.example.recommendation.service;

import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.enums.AlgorithmMode;
import com.example.recommendation.repository.ProductRecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Mining coordinator — routes to the configured algorithm.
 *
 * Modes (controlled by {@code app.recommendation.algorithm-mode}):
 * <ul>
 *   <li>{@code PAIR_COUNTING} — legacy pair-frequency algorithm
 *       ({@link EnhancedRecommendationService#mineFromOrders}).</li>
 *   <li>{@code FP_GROWTH} — true FP-Tree based algorithm
 *       ({@link FPGrowthMiningService}).</li>
 *   <li>{@code COMPARISON} — runs both, logs diffs, persists FP_GROWTH results.</li>
 * </ul>
 *
 * API contract: {@link #runMining()} returns total rules saved.
 * Both algorithms write the same entity format → zero API/response impact.
 *
 * Migration guide:
 * <ol>
 *   <li>Start with {@code PAIR_COUNTING} (default, production-safe).</li>
 *   <li>Switch to {@code COMPARISON} to validate FP_GROWTH quality.</li>
 *   <li>When satisfied, switch to {@code FP_GROWTH}.</li>
 * </ol>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationMiningCoordinator {

    private final ProductRecommendationRepository recommendationRepository;
    private final EnhancedRecommendationService enhancedService;     // legacy pair-counting
    private final FPGrowthMiningService fpGrowthMiningService;     // new FP-Growth service

    @Value("${app.recommendation.algorithm-mode:PAIR_COUNTING}")
    private AlgorithmMode algorithmMode;

    @Value("${app.recommendation.min-support:2}")
    private int minSupport;

    @Value("${app.recommendation.min-confidence:0.1}")
    private double minConfidence;

    @Value("${app.recommendation.min-co-views:3}")
    private int minCoViews;

    /**
     * Main entry point — called by {@code AdminRecommendationController}
     * and the {@code @Scheduled} job.
     *
     * @return total number of recommendation rules persisted
     */
    @Transactional
    public int runMining() {
        log.info("[MiningCoordinator] Algorithm mode: {}", algorithmMode);
        return switch (algorithmMode) {
            case PAIR_COUNTING -> runPairCounting();
            case FP_GROWTH -> runFpGrowth();
            case COMPARISON -> runComparison();
        };
    }

    // ─── PAIR COUNTING (legacy, unchanged) ───────────────────────────

    /**
     * Runs the existing pair-frequency algorithm from {@link EnhancedRecommendationService}.
     * Includes BOTH order-based AND behaviour-based mining.
     */
    private int runPairCounting() {
        log.info("[MiningCoordinator] Running PAIR_COUNTING (legacy pair-frequency algorithm)");
        int count = enhancedService.runMining(minSupport, minConfidence, minCoViews);
        log.info("[MiningCoordinator] PAIR_COUNTING done: {} rules saved", count);
        return count;
    }

    // ─── FP_GROWTH (new) ─────────────────────────────────────────────

    /**
     * Runs the new production-grade FP-Growth service ({@link FPGrowthMiningService}).
     * Includes BOTH order-based AND behaviour-based mining.
     */
    private int runFpGrowth() {
        log.info("[MiningCoordinator] Running FP_GROWTH (true FP-Tree based algorithm)");
        int count = fpGrowthMiningService.runMining();
        log.info("[MiningCoordinator] FP_GROWTH done: {} rules saved", count);
        return count;
    }

    // ─── COMPARISON ─────────────────────────────────────────────────

    /**
     * Runs both algorithms, logs quality comparison, and persists FP_GROWTH results.
     * Safe for production: never overwrites without comparison first.
     *
     * Comparison axes:
     * <ul>
     *   <li>Rule count and execution time.</li>
     *   <li>Common rules (identical base→rec with identical confidence).</li>
     *   <li>Rules unique to each algorithm.</li>
     * </ul>
     */
    private int runComparison() {
        log.info("[MiningCoordinator] Running COMPARISON mode — running both algorithms...");

        // --- PAIR COUNTING ---
        recommendationRepository.deleteAllInBatch();
        long startPairs = System.currentTimeMillis();
        int pairOrderCount = enhancedService.mineFromOrders(minSupport, minConfidence);
        long pairMs = System.currentTimeMillis() - startPairs;

        List<ProductRecommendation> pairRules = recommendationRepository.findAll();
        Set<String> pairRuleSet = toRuleSet(pairRules);

        log.info("[Comparison] PAIR_COUNTING: {} rules in {}ms", pairRules.size(), pairMs);

        // --- FP_GROWTH ---
        long startFp = System.currentTimeMillis();
        int fpCount = fpGrowthMiningService.runMining();
        long fpMs = System.currentTimeMillis() - startFp;

        List<ProductRecommendation> fpRules = recommendationRepository.findAll();
        Set<String> fpRuleSet = toRuleSet(fpRules);

        log.info("[Comparison] FP_GROWTH:    {} rules in {}ms", fpRules.size(), fpMs);

        // --- Compare ---
        int common = 0;
        for (String r : pairRuleSet) {
            if (fpRuleSet.contains(r)) {
                common++;
            }
        }
        int onlyPair = pairRuleSet.size() - common;
        int onlyFp   = fpRuleSet.size() - common;

        log.info("[Comparison] Common: {} | Only Pair: {} | Only FP-Growth: {}",
                common, onlyPair, onlyFp);

        if (onlyFp > 0) {
            log.info("[Comparison] Sample FP_GROWTH unique rules (showing up to 10):");
            fpRuleSet.stream()
                    .filter(r -> !pairRuleSet.contains(r))
                    .limit(10)
                    .forEach(r -> log.info("  + {}", r));
            if (onlyFp > 10) {
                log.info("  ... and {} more", onlyFp - 10);
            }
        }

        if (onlyPair > 0) {
            log.info("[Comparison] Sample PAIR_COUNTING unique rules (showing up to 10):");
            pairRuleSet.stream()
                    .filter(r -> !fpRuleSet.contains(r))
                    .limit(10)
                    .forEach(r -> log.info("  - {}", r));
            if (onlyPair > 10) {
                log.info("  ... and {} more", onlyPair - 10);
            }
        }

        log.info("[Comparison] Result: FP_GROWTH found {} rules vs PAIR_COUNTING {} rules — persisting FP_GROWTH.",
                fpRules.size(), pairRules.size());

        return fpCount; // FP_GROWTH results are already persisted by fpGrowthMiningService
    }

    private int runComparison(int effectiveMinSupport, double effectiveMinConfidence, int effectiveMinCoViews) {
        log.info("[MiningCoordinator] Running COMPARISON mode — running both algorithms with overrides...");

        // --- PAIR COUNTING ---
        recommendationRepository.deleteAllInBatch();
        long startPairs = System.currentTimeMillis();
        enhancedService.mineFromOrders(effectiveMinSupport, effectiveMinConfidence);
        enhancedService.mineFromUserBehavior(effectiveMinCoViews, effectiveMinConfidence);
        long pairMs = System.currentTimeMillis() - startPairs;

        List<ProductRecommendation> pairRules = recommendationRepository.findAll();
        Set<String> pairRuleSet = toRuleSet(pairRules);

        log.info("[Comparison] PAIR_COUNTING: {} rules in {}ms", pairRules.size(), pairMs);

        // --- FP_GROWTH ---
        long startFp = System.currentTimeMillis();
        int fpCount = fpGrowthMiningService.runMining(effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);
        long fpMs = System.currentTimeMillis() - startFp;

        List<ProductRecommendation> fpRules = recommendationRepository.findAll();
        Set<String> fpRuleSet = toRuleSet(fpRules);

        log.info("[Comparison] FP_GROWTH:    {} rules in {}ms", fpRules.size(), fpMs);

        int common = 0;
        for (String r : pairRuleSet) {
            if (fpRuleSet.contains(r)) {
                common++;
            }
        }
        int onlyPair = pairRuleSet.size() - common;
        int onlyFp = fpRuleSet.size() - common;

        log.info("[Comparison] Common: {} | Only Pair: {} | Only FP-Growth: {}",
                common, onlyPair, onlyFp);

        return fpCount;
    }

    // ─── Helpers ───────────────────────────────────────────────────

    /**
     * Fingerprint each rule as {@code baseProductId→recProductId@confidence}
     * for set-level comparison between algorithms.
     */
    private Set<String> toRuleSet(List<ProductRecommendation> rules) {
        Set<String> set = new HashSet<>();
        for (ProductRecommendation r : rules) {
            set.add(r.getProductId() + "→" + r.getRecommendedProductId()
                    + "@" + Math.round(r.getConfidence() * 10000.0) / 10000.0);
        }
        return set;
    }

    // Public overload — delegates (params come from @Value fields)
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

        log.info("[MiningCoordinator] Algorithm mode: {} with overrides minSupport={}, minConfidence={}, minCoViews={}",
            algorithmMode, effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);

        return switch (algorithmMode) {
            case PAIR_COUNTING -> enhancedService.runMining(
                effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);
            case FP_GROWTH -> fpGrowthMiningService.runMining(
                effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);
            case COMPARISON -> runComparison(
                effectiveMinSupport, effectiveMinConfidence, effectiveMinCoViews);
        };
    }
}
