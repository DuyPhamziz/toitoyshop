package com.example.recommendation.fptree;

import lombok.extern.slf4j.Slf4j;

import java.util.*;

/**
 * FP-Growth mining engine — pure algorithm implementation.
 *
 * <h3>Algorithm</h3>
 * <ol>
 *   <li>Build FP-Tree from transactions ({@link FPTreeCore}).</li>
 *   <li>For each item in F-List (descending frequency):
 *       <ul>
 *         <li>Record item ∪ suffix as a frequent itemset.</li>
 *         <li>Build conditional pattern base (prefix paths ending at this item).</li>
 *         <li>Build conditional FP-Tree from the base.</li>
 *         <li>If single-path → enumerate all sub-patterns.</li>
 *         <li>Otherwise → recurse with this item as suffix.</li>
 *       </ul>
 *   </li>
 *   <li>Convert frequent itemsets to association rules with confidence and lift.</li>
 * </ol>
 *
 * Thread-safety: single-threaded; instantiate one object per mining run.
 *
 * @see FPTreeCore
 * @see FPGrowthMiningService  — production wrapper that persists rules
 */
@Slf4j
public class FPGrowthCore {

    /** Frequent itemsets found, keyed by UUID-sorted item list. */
    private final Map<List<UUID>, Integer> frequentItemsets = new LinkedHashMap<>();
    private final int minSupport;
    private final double minConfidence;
    private final int maxItemsetSize;
    /** Comparator for canonical (UUID-sorted) itemset ordering. */
    private static final Comparator<UUID> UUID_ORDER = Comparator.comparing(UUID::toString);

    /**
     * @param minSupport   minimum frequency (inclusive)
     * @param minConfidence minimum confidence for rules (0.0–1.0)
     */
    public FPGrowthCore(int minSupport, double minConfidence) {
        this(minSupport, minConfidence, Integer.MAX_VALUE);
    }

    /**
     * @param minSupport   minimum frequency (inclusive)
     * @param minConfidence minimum confidence for rules (0.0–1.0)
     * @param maxItemsetSize maximum number of items in any itemset (caps rule explosion)
     */
    public FPGrowthCore(int minSupport, double minConfidence, int maxItemsetSize) {
        this.minSupport = Math.max(1, minSupport);
        this.minConfidence = Math.max(0.0, Math.min(1.0, minConfidence));
        this.maxItemsetSize = Math.max(1, maxItemsetSize);
    }

    // ─── Public mining API ─────────────────────────────────────────────

    /**
     * Mine all frequent itemsets from the given transactions.
     * Results are accessible via {@link #getFrequentItemsets()}.
     *
     * @param transactions collection of transactions (each = set of product UUIDs)
     * @return unmodifiable view of frequent itemsets (itemset → support count)
     */
    public Map<List<UUID>, Integer> mine(List<Set<UUID>> transactions) {
        if (transactions == null || transactions.isEmpty()) {
            log.warn("[FPGrowthCore] No transactions provided — returning empty result.");
            frequentItemsets.clear();
            return Collections.emptyMap();
        }

        log.info("[FPGrowthCore] Starting mining: {} transactions, minSupport={}, minConfidence={}",
                transactions.size(), minSupport, minConfidence);
        frequentItemsets.clear();

        // Step 1: build FP-Tree
        long treeStart = System.currentTimeMillis();
        FPTreeCore tree = new FPTreeCore(transactions, minSupport);
        long treeMs = System.currentTimeMillis() - treeStart;

        if (tree.getItems().isEmpty()) {
            log.warn("[FPGrowthCore] No frequent items found at minSupport={}.", minSupport);
            return Collections.emptyMap();
        }

        log.info("[FPGrowthCore] FP-Tree built in {}ms: {} frequent items, {} transactions, singlePath={}",
                treeMs, tree.getItems().size(), tree.getTransactionCount(), tree.isSinglePath());

        // Step 2: recursive mining
        long mineStart = System.currentTimeMillis();
        fpGrowth(tree, new ArrayList<>(), -1); // -1 = no suffix
        long mineMs = System.currentTimeMillis() - mineStart;

        log.info("[FPGrowthCore] Mining complete in {}ms: {} frequent itemsets found.",
                mineMs, frequentItemsets.size());

        // Step 3: log top itemsets by size
        logFrequentItemsetsSummary();

        return Collections.unmodifiableMap(frequentItemsets);
    }

    /**
     * Convert mined frequent itemsets to association rules.
     *
     * For each itemset with ≥ 2 items, all non-empty proper subsets
     * become antecedents with the remainder as consequent.
     *
     * @param transactionCount total number of transactions (used for lift denominator)
     * @return list of generated rules
     */
    public List<AssociationRule> generateRules(int transactionCount) {
        if (frequentItemsets.isEmpty()) return Collections.emptyList();

        // Compute item support map: item → aggregate support across all itemsets
        Map<UUID, Long> itemSupport = new HashMap<>();
        for (Map.Entry<List<UUID>, Integer> e : frequentItemsets.entrySet()) {
            int support = e.getValue();
            for (UUID item : e.getKey()) {
                itemSupport.merge(item, (long) support, Long::sum);
            }
        }

        List<AssociationRule> rules = new ArrayList<>();
        for (Map.Entry<List<UUID>, Integer> e : frequentItemsets.entrySet()) {
            List<UUID> itemset = e.getKey();
            if (itemset.size() < 2) continue;
            int itemsetSupport = e.getValue();

            int n = itemset.size();
            // Generate all non-empty proper subsets → rule antecedents
            for (int mask = 1; mask < (1 << n) - 1; mask++) {
                List<UUID> antecedent = new ArrayList<>();
                List<UUID> consequent  = new ArrayList<>();
                for (int i = 0; i < n; i++) {
                    if ((mask & (1 << i)) != 0) {
                        antecedent.add(itemset.get(i));
                    } else {
                        consequent.add(itemset.get(i));
                    }
                }
                if (antecedent.isEmpty() || consequent.isEmpty()) continue;

                // Support(antecedent) = actual support of that itemset (exact match).
                // Itemsets are stored as Lists in F-list order; antecedent is already sorted.
                Integer storedAnteSupport = frequentItemsets.get(antecedent);
                if (storedAnteSupport == null) continue;
                long anteSupport = storedAnteSupport;

                double confidence = (double) itemsetSupport / anteSupport;
                if (confidence < minConfidence) continue;

                // Lift = confidence / P(consequent) = conf / (consSupport / txCount)
                long consSupport = 0;
                for (UUID c : consequent) {
                    consSupport = Math.max(consSupport, itemSupport.getOrDefault(c, 0L));
                }
                double lift = (consSupport > 0 && transactionCount > 0)
                        ? confidence * transactionCount / consSupport
                        : 1.0;

                rules.add(new AssociationRule(
                        Collections.unmodifiableList(new ArrayList<>(antecedent)),
                        Collections.unmodifiableList(new ArrayList<>(consequent)),
                        itemsetSupport,
                        (int) anteSupport,
                        confidence,
                        lift
                ));
            }
        }

        log.info("[FPGrowthCore] Generated {} association rules (minConfidence={})", rules.size(), minConfidence);
        return rules;
    }

    /** All frequent itemsets found (for testing / inspection). */
    public Map<List<UUID>, Integer> getFrequentItemsets() {
        return Collections.unmodifiableMap(frequentItemsets);
    }

    /** Number of frequent itemsets found. */
    public int itemsetCount() {
        return frequentItemsets.size();
    }

    // ─── Private recursive mining ──────────────────────────────────────

    /**
     * Core FP-Growth recursive step.
     *
     * @param tree          current (conditional) FP-Tree
     * @param suffix        current suffix pattern (prepended to each discovered itemset)
     * @param suffixSupport support of the suffix in the ORIGINAL tree (-1 for empty suffix).
     *                      Used to compute the correct support of the new itemset:
     *                      - Empty suffix → use tree's itemFrequency (true support of item)
     *                      - Non-empty suffix → new pattern support = min(suffixOriginalSupport, condItemFreq)
     */
    private void fpGrowth(FPTreeCore tree, List<UUID> suffix, int suffixSupport) {
        List<UUID> fList = new ArrayList<>(tree.getItems());

        for (UUID item : fList) {
            // Build new itemset = suffix ∪ {item}
            List<UUID> pattern = new ArrayList<>(suffix);
            pattern.add(item);

            // Support of the new itemset:
            // - If suffix is empty: support = tree's true itemFrequency (from original transaction scan)
            // - If suffix is non-empty: support = min(originalSuffixSupport, nodeCountInConditionalTree)
            //   This is the fundamental FP-Growth invariant: the conditional tree contains
            //   exactly the transactions that have the suffix, so the bottleneck is the
            //   minimum of the suffix support and the item's node count in those transactions.
            //   CRITICAL: use supportOf(item) which sums actual node counts — NOT getItemFrequency()
            //   which may return a weight-sum that differs from node counts in conditional trees.
            int support;
            if (suffix.isEmpty()) {
                support = tree.getItemFrequency().getOrDefault(item, 0);
            } else {
                int nodeCountInCond = tree.supportOf(item);
                support = Math.min(suffixSupport, nodeCountInCond);
            }

            if (support >= minSupport) {
                // Store with canonical UUID-sorted order so lookups always match,
                // regardless of how the itemset was constructed (F-list vs conditional tree order).
                List<UUID> canonical = pattern.stream()
                        .sorted(UUID_ORDER)
                        .toList();
                frequentItemsets.putIfAbsent(canonical, support);
            }

            // Only recurse if the new itemset hasn't exceeded the size cap.
            // This bounds rule explosion: n items → at most 2^n subsets,
            // so limiting size to 3 keeps output manageable.
            if (pattern.size() >= maxItemsetSize) continue;

            // Build conditional pattern base and recurse
            List<WeightedPath> condBase = buildConditionalPatternBase(tree, item);
            if (condBase.isEmpty()) continue;

            FPTreeCore condTree = FPTreeCore.fromOrderedPaths(condBase, minSupport);
            if (condTree.getItems().isEmpty()) continue;

            // Recurse: the new suffix = pattern, its support = this itemset's support
            fpGrowth(condTree, pattern, support);
        }
    }

    /**
     * Build the conditional pattern base for a given item.
     * Each tree node carries its transaction count — the prefix path is emitted
     * that many times with the correct weight so the conditional FP-Tree receives
     * accurate frequency data (NOT normalised to 1).
     */
    List<WeightedPath> buildConditionalPatternBase(FPTreeCore tree, UUID item) {
        List<WeightedPath> base = new ArrayList<>();
        for (FPTreeNode node : tree.nodesFor(item)) {
            List<UUID> prefix = node.getPrefixPath(); // root-to-leaf order, excludes item
            int count = node.getCount();
            // One weighted path per node is enough; repeating `count` times would square the weight.
            if (!prefix.isEmpty() && count > 0) {
                base.add(new WeightedPath(new ArrayList<>(prefix), count));
            }
        }
        return base;
    }

    // ─── Logging helpers ────────────────────────────────────────────────

    private void logFrequentItemsetsSummary() {
        if (frequentItemsets.isEmpty()) return;

        Map<Integer, Long> sizeCounts = new TreeMap<>();
        for (List<UUID> itemset : frequentItemsets.keySet()) {
            sizeCounts.merge(itemset.size(), 1L, Long::sum);
        }
        log.info("[FPGrowthCore] Frequent itemsets by size: {}", sizeCounts);

        // Log top-5 by support
        frequentItemsets.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
                .limit(5)
                .forEach(e -> log.debug("[FPGrowthCore]   top itemset: {} (support={})",
                        formatItemset(e.getKey()), e.getValue()));
    }

    private String formatItemset(List<UUID> itemset) {
        return itemset.stream()
                .map(id -> {
                    String s = id.toString();
                    return s.substring(0, Math.min(8, s.length()));
                })
                .toList()
                .toString();
    }

    // ─── Rule value object ─────────────────────────────────────────────

    /**
     * Immutable association rule record.
     * All fields are non-null.
     */
    public record AssociationRule(
            List<UUID> antecedent,
            List<UUID> consequent,
            int itemsetSupport,
            int antecedentSupport,
            double confidence,
            double lift
    ) {}
}