package com.example.recommendation.fptree;

import lombok.extern.slf4j.Slf4j;

import java.util.*;

/**
 * Core FP-Growth recursive mining engine.
 *
 * Produces frequent itemsets as: Map<Itemset → SupportCount>
 *
 * Algorithm:
 * 1. Build FP-Tree from transactions.
 * 2. Mine recursively:
 *    a. For each item in F-List (desc freq):
 *         - Build conditional pattern base (prefix paths ending at this item).
 *         - If conditional tree has a single path → enumerate all sub-patterns.
 *         - Else → build conditional FP-Tree and recurse.
 * 3. Return all frequent itemsets with their support counts.
 *
 * Thread-safety: single-threaded; instantiate one per mining run.
 */
@Slf4j
public class FPMinerService {

    /** Key = sorted, immutable itemset; Value = support count. */
    private final Map<List<UUID>, Integer> frequentItemsets = new LinkedHashMap<>();
    private final int minSupport;

    public FPMinerService(int minSupport) {
        this.minSupport = minSupport;
    }

    /**
     * Mine all frequent itemsets from the given transactions.
     * Returns an unmodifiable view.
     */
    public Map<List<UUID>, Integer> mine(List<Set<UUID>> transactions) {
        log.debug("[FPGrowth] Starting mining: {} transactions, minSupport={}", transactions.size(), minSupport);
        frequentItemsets.clear();

        if (transactions == null || transactions.isEmpty()) {
            log.warn("[FPGrowth] No transactions provided — returning empty itemsets.");
            return Collections.emptyMap();
        }

        FPTreeImpl tree = new FPTreeImpl(transactions, minSupport);
        if (tree.getItems().isEmpty()) {
            log.warn("[FPGrowth] No frequent items found at minSupport={}.", minSupport);
            return Collections.emptyMap();
        }

        log.debug("[FPGrowth] FP-Tree built: {} frequent items, {} total transactions, isSinglePath={}",
                tree.getItems().size(), tree.getTransactionCount(), tree.isSinglePath());

        // Recursive mining
        fpGrowth(tree, new ArrayList<>());

        log.debug("[FPGrowth] Mining complete: {} frequent itemsets found.", frequentItemsets.size());
        return Collections.unmodifiableMap(frequentItemsets);
    }

    /**
     * Main FP-Growth recursive step.
     *
     * @param tree       current (conditional) FP-Tree
     * @param suffix     current suffix pattern (itemset appended to each found pattern)
     */
    private void fpGrowth(FPTreeImpl tree, List<UUID> suffix) {
        // Items in F-List order (descending frequency)
        List<UUID> fList = new ArrayList<>(tree.getItems());

        for (UUID item : fList) {
            // --- Generate pattern: suffix ∪ {item} ---
            List<UUID> pattern = new ArrayList<>(suffix);
            pattern.add(item);
            int support = tree.supportOf(item);
            if (support >= minSupport) {
                frequentItemsets.put(Collections.unmodifiableList(pattern), support);
            }

            // --- Build conditional pattern base ---
            List<List<UUID>> condBase = buildConditionalPatternBase(tree, item);
            if (condBase.isEmpty()) continue;

            // --- Build conditional FP-Tree ---
            FPTreeImpl condTree = FPTreeImpl.fromOrderedPaths(condBase, minSupport, null);
            if (condTree.getItems().isEmpty()) continue;

            if (condTree.isSinglePath()) {
                // Single path → enumerate all sub-combinations of the path
                enumerateSinglePath(condTree, pattern);
            } else {
                // Branching → recurse
                fpGrowth(condTree, pattern);
            }
        }
    }

    /**
     * When the conditional FP-Tree is a single path, generate all sub-patterns
     * by taking subsets of the path (excluding the empty set).
     *
     * For a path with items [a, b, c] (root→a→b→c), the conditional
     * patterns (prefixes) are: [c,b], [c], and each combined with the suffix.
     */
    private void enumerateSinglePath(FPTreeImpl tree, List<UUID> suffix) {
        List<UUID> pathItems = extractPathItems(tree);
        int n = pathItems.size();

        // Subsets of pathItems (indices 0..n-1), excluding the full set (all true).
        // For each non-empty subset mask: combine subset ∪ suffix → pattern.
        int totalSubsets = (1 << n) - 1;
        for (int mask = 1; mask <= totalSubsets; mask++) {
            List<UUID> pattern = new ArrayList<>(suffix);
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) {
                    pattern.add(pathItems.get(i));
                }
            }
            if (pattern.isEmpty()) continue;

            // Support of this pattern = minimum count on the path (the bottleneck node).
            int minCount = Integer.MAX_VALUE;
            for (UUID it : pathItems) {
                int sc = tree.supportOf(it);
                if (sc < minCount) minCount = sc;
            }
            if (minCount == Integer.MAX_VALUE) minCount = 1;
            if (minCount >= minSupport) {
                frequentItemsets.put(Collections.unmodifiableList(pattern), minCount);
            }
        }
    }

    /**
     * Extract all items on the single path from root to the only leaf,
     * in root-to-leaf order.
     */
    private List<UUID> extractPathItems(FPTreeImpl tree) {
        List<UUID> items = new ArrayList<>();
        // Start from any child of root (single-path guarantees exactly one).
        Map<UUID, FPNodeImpl> children = tree.getRoot().getChildren();
        if (children == null || children.isEmpty()) return items;

        FPNodeImpl node = children.values().iterator().next();
        while (node != null && !node.isRoot()) {
            items.add(node.getItem());
            children = node.getChildren();
            if (children == null || children.isEmpty()) break;
            node = children.values().iterator().next();
        }
        return items;
    }

    /**
     * Build the conditional pattern base for an item.
     * The base consists of all prefix paths that end in this item,
     * each annotated with the count of the ending node.
     *
     * @return List<Set<UUID>> where each set is a prefix path (reversed order)
     */
    private List<List<UUID>> buildConditionalPatternBase(FPTreeImpl tree, UUID item) {
        List<List<UUID>> base = new ArrayList<>();
        for (FPNodeImpl node : tree.nodesFor(item)) {
            List<UUID> prefix = node.getPrefixPath(); // top→root order
            int count = node.getCount();
            for (int i = 0; i < count; i++) {
                base.add(new ArrayList<>(prefix));
            }
        }
        return base;
    }

    /** All frequent itemsets found (for testing / inspection). */
    public Map<List<UUID>, Integer> getFrequentItemsets() {
        return Collections.unmodifiableMap(frequentItemsets);
    }

    /** Number of frequent itemsets found. */
    public int itemsetCount() {
        return frequentItemsets.size();
    }
}
