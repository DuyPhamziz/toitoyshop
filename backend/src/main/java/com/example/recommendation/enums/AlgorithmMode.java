package com.example.recommendation.enums;

/**
 * Algorithm mode for recommendation mining.
 *
 * PAIR_COUNTING (OLD): Simple co-occurrence counting — pair frequency / product frequency = confidence.
 *   Pros: Simple, fast, works for small datasets.
 *   Cons: Generates candidates for every pair; no multi-itemset pruning.
 *
 * FP_GROWTH (NEW): Full FP-Tree based algorithm.
 *   Pros: No candidate generation, only 2 DB scans, mines multi-item itemsets correctly.
 *   Cons: Higher memory usage for large trees.
 *
 * COMPARISON: Runs both and logs diff — used only for validation before switching.
 */
public enum AlgorithmMode {
    /** Legacy pair-counting (existing logic in EnhancedRecommendationService.mineFromOrders). */
    PAIR_COUNTING,

    /** Full FP-Growth implementation (new FPMinerService). */
    FP_GROWTH,

    /**
     * Validation mode — runs both algorithms, compares frequent itemsets and rules.
     * Results are logged but NOT persisted. Used during migration/testing.
     * After enough successful runs, switch to FP_GROWTH.
     */
    COMPARISON
}