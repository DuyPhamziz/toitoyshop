package com.example.recommendation.fptree;

import lombok.extern.slf4j.Slf4j;

import java.util.*;

/**
 * Prefix path with its transaction count, used to build conditional FP-Trees.
 * Each node in the FP-Tree represents multiple transactions sharing that path;
 * the count must be preserved when constructing the conditional base.
 */
record WeightedPath(List<UUID> path, int count) {}

/**
 * FP-Tree data structure for the FP-Growth algorithm.
 *
 * <h3>Build algorithm</h3>
 * <ol>
 *   <li>Scan transactions → count raw item frequency.</li>
 *   <li>Filter items below {@code minSupport} → frequent item set.</li>
 *   <li>Sort frequent items descending by count → F-List (with stable UUID tiebreak).</li>
 *   <li>For each transaction: filter to F-List items, sort by F-List order,
 *       insert into tree (shared prefixes merge automatically).</li>
 *   <li>Maintain a header table: item → first node in tree (traversed via nodeLink).</li>
 * </ol>
 *
 * <h3>Mining support</h3>
 * <ul>
 *   <li>{@link #getItems()} — all frequent items (header table keys).</li>
 *   <li>{@link #nodesFor(UUID)} — iterate all tree nodes containing an item.</li>
 *   <li>{@link #supportOf(UUID)} — sum of node counts for an item (its true support).</li>
 *   <li>{@link #isSinglePath()} — true when every node has ≤ 1 child.</li>
 * </ul>
 *
 * This class uses the correct {@link FPNodeImpl} node implementation internally.
 * It is NOT thread-safe — create one instance per mining run.
 *
 * @see FPGrowthCore
 */
@Slf4j
public class FPTreeCore {

    private final FPTreeNode root;
    /** Header table: item → first node in tree (linked via nodeLink). */
    private final Map<UUID, FPTreeNode> headerTable;
    private final int minSupport;
    private final int transactionCount;
    /** Frequent-item frequency (support ≥ minSupport). Nullable for zero-arg constructor. */
    private Map<UUID, Integer> itemFrequency;

    // ─── Constructors ───────────────────────────────────────────────────

    /**
     * Build FP-Tree from a collection of unordered transactions.
     *
     * @param transactions non-null collection; each Set is one transaction
     * @param minSupport   minimum support threshold (inclusive)
     */
    public FPTreeCore(Collection<Set<UUID>> transactions, int minSupport) {
        this.minSupport = minSupport;
        this.root = new FPTreeNode();

        // Step 1: raw frequency scan
        Map<UUID, Integer> rawFreq = new LinkedHashMap<>();
        for (Set<UUID> tx : transactions) {
            if (tx == null) continue;
            for (UUID item : tx) {
                if (item != null) rawFreq.merge(item, 1, Integer::sum);
            }
        }

        // Step 2: filter to frequent items
        this.itemFrequency = new LinkedHashMap<>();
        for (Map.Entry<UUID, Integer> e : rawFreq.entrySet()) {
            if (e.getValue() >= minSupport) {
                this.itemFrequency.put(e.getKey(), e.getValue());
            }
        }

        this.transactionCount = transactions.size();

        if (itemFrequency.isEmpty()) {
            this.headerTable = Collections.emptyMap();
            return;
        }

        // Step 3: F-List (descending frequency, stable UUID tiebreak)
        List<UUID> fList = itemFrequency.entrySet().stream()
                .sorted((a, b) -> {
                    int cmp = Integer.compare(b.getValue(), a.getValue());
                    return cmp != 0 ? cmp : a.getKey().toString().compareTo(b.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();

        Map<UUID, Integer> fRank = new HashMap<>();
        for (int i = 0; i < fList.size(); i++) fRank.put(fList.get(i), i);

        // Step 4: header table + insert
        this.headerTable = new LinkedHashMap<>();
        for (Set<UUID> tx : transactions) {
            if (tx == null) continue;
            List<UUID> ordered = tx.stream()
                    .filter(itemFrequency::containsKey)
                    .sorted(Comparator.comparingInt(fRank::get))
                    .toList();
            if (ordered.isEmpty()) continue;
            insertPath(ordered, 1);
        }
    }

    /**
     * Build FP-Tree from pre-ordered paths (used when constructing conditional trees).
     * Each path is assumed to already be sorted by F-List order.
     *
     * @param orderedPaths each path is already sorted by descending frequency
     * @param minSupport   minimum support
     * @param itemFreq     optional pre-computed frequencies (null = compute from paths)
     */
    public static FPTreeCore fromOrderedPaths(List<List<UUID>> orderedPaths,
                                              int minSupport,
                                              Map<UUID, Integer> itemFreq) {
        Objects.requireNonNull(orderedPaths, "orderedPaths must not be null");

        Map<UUID, Integer> freq = new LinkedHashMap<>();
        if (itemFreq != null) {
            freq.putAll(itemFreq);
        } else {
            for (List<UUID> path : orderedPaths) {
                if (path == null) continue;
                for (UUID item : path) {
                    if (item != null) freq.merge(item, 1, Integer::sum);
                }
            }
        }

        Map<UUID, Integer> frequentFreq = new LinkedHashMap<>();
        for (Map.Entry<UUID, Integer> e : freq.entrySet()) {
            if (e.getValue() >= minSupport) {
                frequentFreq.put(e.getKey(), e.getValue());
            }
        }

        // Build F-List for ordering
        List<UUID> fList = frequentFreq.entrySet().stream()
                .sorted((a, b) -> {
                    int cmp = Integer.compare(b.getValue(), a.getValue());
                    return cmp != 0 ? cmp : a.getKey().toString().compareTo(b.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();

        Map<UUID, Integer> fRank = new HashMap<>();
        for (int i = 0; i < fList.size(); i++) fRank.put(fList.get(i), i);

        // Build the tree manually using direct node construction
        FPTreeCore tree = new FPTreeCore(frequentFreq, orderedPaths.size());

        if (frequentFreq.isEmpty()) return tree;

        for (List<UUID> path : orderedPaths) {
            if (path == null) continue;
            List<UUID> ordered = path.stream()
                    .filter(frequentFreq::containsKey)
                    .sorted(Comparator.comparingInt(fRank::get))
                    .toList();
            if (ordered.isEmpty()) continue;
            tree.insertPath(ordered, 1);
        }
        return tree;
    }

    /**
     * Build FP-Tree from pre-ordered weighted paths (used when constructing conditional trees).
     * Each path carries its transaction count — paths are inserted with that weight,
     * not normalised to 1.
     *
     * @param weightedPaths each entry is a prefix path (sorted) with transaction count
     * @param minSupport    minimum support
     */
    public static FPTreeCore fromOrderedPaths(List<WeightedPath> weightedPaths,
                                              int minSupport) {
        Objects.requireNonNull(weightedPaths, "weightedPaths must not be null");

        // Compute frequency: each path contributes its full weight to each item
        Map<UUID, Integer> freq = new LinkedHashMap<>();
        int totalCount = 0;
        for (WeightedPath wp : weightedPaths) {
            List<UUID> path = wp.path();
            int w = wp.count();
            totalCount += w;
            if (path == null || w == 0) continue;
            for (UUID item : path) {
                if (item != null) freq.merge(item, w, Integer::sum);
            }
        }

        Map<UUID, Integer> frequentFreq = new LinkedHashMap<>();
        for (Map.Entry<UUID, Integer> e : freq.entrySet()) {
            if (e.getValue() >= minSupport) {
                frequentFreq.put(e.getKey(), e.getValue());
            }
        }

        FPTreeCore tree = new FPTreeCore(frequentFreq, totalCount);

        if (frequentFreq.isEmpty()) return tree;

        List<UUID> fList = frequentFreq.entrySet().stream()
                .sorted((a, b) -> {
                    int cmp = Integer.compare(b.getValue(), a.getValue());
                    return cmp != 0 ? cmp : a.getKey().toString().compareTo(b.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();

        Map<UUID, Integer> fRank = new HashMap<>();
        for (int i = 0; i < fList.size(); i++) fRank.put(fList.get(i), i);

        for (WeightedPath wp : weightedPaths) {
            List<UUID> path = wp.path();
            if (path == null) continue;
            List<UUID> ordered = path.stream()
                    .filter(frequentFreq::containsKey)
                    .sorted(Comparator.comparingInt(fRank::get))
                    .toList();
            if (ordered.isEmpty()) continue;
            tree.insertWeightedPath(ordered, wp.count());
        }
        return tree;
    }

    /**
     * Insert an ordered path with an explicit transaction count.
     * Unlike {@link #insertPath} which hard-codes count=1, this inserts the full weight.
     */
    private void insertWeightedPath(List<UUID> items, int count) {
        FPTreeNode current = root;
        for (UUID item : items) {
            Map<UUID, FPNodeImpl> children = current.rawChildren();
            FPNodeImpl next = children.get(item);
            if (next == null) {
                next = new FPNodeImpl(item);
                next.setParent(current.raw());
                next.setCount(count);
                children.put(item, next);
                FPTreeNode nextWrapper = new FPTreeNode(next);
                if (!headerTable.containsKey(item)) {
                    headerTable.put(item, nextWrapper);
                } else {
                    FPTreeNode tail = headerTable.get(item);
                    while (tail.getNodeLink() != null) tail = tail.getNodeLink();
                    tail.setNodeLink(nextWrapper);
                }
            } else {
                next.incrementCount(count);
            }
            current = new FPTreeNode(next);
        }
    }

    /**
     * Package-visible constructor used by fromOrderedPaths().
     * Builds the skeleton (header table, F-List) without inserting any paths.
     */
    FPTreeCore(Map<UUID, Integer> frequentFreq, int txCount) {
        this.minSupport = 0;
        this.transactionCount = txCount;
        this.itemFrequency = new LinkedHashMap<>(frequentFreq);
        this.root = new FPTreeNode();
        this.headerTable = new LinkedHashMap<>();
    }

    // ─── Path insertion ────────────────────────────────────────────────

    /**
     * Insert one ordered item list as a path into the tree, incrementing counts.
     * Maintains header table node links (appends to end of each item's linked list).
     */
    private void insertPath(List<UUID> items, int count) {
        FPTreeNode current = root;
        for (UUID item : items) {
            Map<UUID, FPNodeImpl> children = current.rawChildren();
            FPNodeImpl next = children.get(item);
            if (next == null) {
                next = new FPNodeImpl(item);
                next.setParent(current.raw());
                children.put(item, next);
                FPTreeNode nextWrapper = new FPTreeNode(next);
                if (!headerTable.containsKey(item)) {
                    headerTable.put(item, nextWrapper);
                } else {
                    FPTreeNode tail = headerTable.get(item);
                    while (tail.getNodeLink() != null) tail = tail.getNodeLink();
                    tail.setNodeLink(nextWrapper);
                }
            }
            next.incrementCount(count);
            current = new FPTreeNode(next);
        }
    }

    // ─── Mining API ────────────────────────────────────────────────────

    /** All frequent items in this tree (header-table key set). */
    public Set<UUID> getItems() {
        return headerTable != null ? Collections.unmodifiableMap(headerTable).keySet() : Collections.emptySet();
    }

    /** F-List frequency map (support ≥ minSupport). */
    public Map<UUID, Integer> getItemFrequency() {
        return itemFrequency != null ? Collections.unmodifiableMap(itemFrequency) : Collections.emptyMap();
    }

    /** Root node of this tree. */
    public FPTreeNode getRoot() {
        return root;
    }

    /** Header-table node for a given item, or null. */
    public FPTreeNode getHeaderNode(UUID item) {
        return headerTable != null ? headerTable.get(item) : null;
    }

    /**
     * Iterate all tree nodes that contain a given item (via header-table linked list).
     */
    public Iterable<FPTreeNode> nodesFor(UUID item) {
        if (headerTable == null) return Collections.emptyList();
        FPTreeNode start = headerTable.get(item);
        return () -> new Iterator<>() {
            private FPTreeNode current = start;
            @Override public boolean hasNext() { return current != null; }
            @Override public FPTreeNode next() {
                FPTreeNode result = current;
                current = current.getNodeLink();
                return result;
            }
        };
    }

    /**
     * Total count (support) of an item across the entire tree.
     * Equal to the sum of all node counts for that item.
     */
    public int supportOf(UUID item) {
        int sum = 0;
        for (FPTreeNode n : nodesFor(item)) sum += n.getCount();
        return sum;
    }

    /**
     * True when every node in the tree has at most one child.
     * Enables fast mining via power-set enumeration instead of recursion.
     */
    public boolean isSinglePath() {
        return isSinglePath(root);
    }

    private boolean isSinglePath(FPTreeNode node) {
        int nChildren = node.getChildren().size();
        if (nChildren == 0) return true;
        if (nChildren > 1) return false;
        return isSinglePath(node.getChildren().values().iterator().next());
    }

    /** Number of transactions used to build this tree. */
    public int getTransactionCount() {
        return transactionCount;
    }

    @Override
    public String toString() {
        return "FPTreeCore[frequentItems=" + (itemFrequency != null ? itemFrequency.size() : 0)
                + ", transactions=" + transactionCount
                + ", minSupport=" + minSupport
                + ", singlePath=" + isSinglePath()
                + "]";
    }
}
