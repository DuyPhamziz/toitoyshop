package com.example.recommendation.fptree;

import lombok.Getter;

import java.util.*;

/**
 * FP-Tree — correct implementation for UUID items.
 *
 * Build algorithm:
 * 1. Scan transactions → count item frequency.
 * 2. Filter by minSupport, sort descending → F-List.
 * 3. For each transaction: filter to F-List items, sort by F-List order,
 *    insert into tree (shared prefixes get merged).
 * 4. Build header table: item → first node in tree.
 *    Node.link traverses all nodes with the same item.
 *
 * Mining:
 * - For each item in F-List order (descending freq):
 *     1. Build conditional pattern base (prefix paths ending in this item).
 *     2. Build conditional FP-Tree from the base.
 *     3. Recurse: mine items in the conditional tree.
 */
@Getter
public class FPTreeImpl {

    private final FPNodeImpl root;
    /** Header table: item → first tree node with that item (linked via nodeLink). */
    private final Map<UUID, FPNodeImpl> headerTable;
    private final int minSupport;
    /** Total count of transactions used to build this tree. */
    private final int transactionCount;
    /** Item → frequency across all transactions (only items >= minSupport). */
    private final Map<UUID, Integer> itemFrequency;

    /**
     * Build FP-Tree from unordered transactions (primary entry point).
     *
     * @param transactions non-null List<Set<UUID>>
     * @param minSupport  minimum frequency to keep an item
     */
    public FPTreeImpl(List<Set<UUID>> transactions, int minSupport) {
        this.minSupport = minSupport;
        this.root = new FPNodeImpl();
        this.headerTable = new LinkedHashMap<>();
        this.transactionCount = transactions.size();

        // --- Step 1: count frequency ---
        Map<UUID, Integer> rawFreq = new LinkedHashMap<>();
        for (Set<UUID> tx : transactions) {
            if (tx == null) continue;
            for (UUID item : tx) {
                if (item != null) rawFreq.merge(item, 1, Integer::sum);
            }
        }

        // Filter to frequent items only
        this.itemFrequency = new LinkedHashMap<>();
        for (Map.Entry<UUID, Integer> e : rawFreq.entrySet()) {
            if (e.getValue() >= minSupport) {
                this.itemFrequency.put(e.getKey(), e.getValue());
            }
        }

        if (itemFrequency.isEmpty()) return;

        // --- Step 2: F-List (frequency descending, stable) ---
        List<UUID> fList = itemFrequency.entrySet().stream()
                .sorted((a, b) -> {
                    int cmp = Integer.compare(b.getValue(), a.getValue());
                    if (cmp != 0) return cmp;
                    return a.getKey().toString().compareTo(b.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();

        Map<UUID, Integer> fRank = new HashMap<>();
        for (int i = 0; i < fList.size(); i++) fRank.put(fList.get(i), i);

        // --- Step 3: insert transactions into tree ---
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
     * Static factory — build FP-Tree from pre-ordered paths (conditional trees).
     * Each path is already sorted by F-List order.
     *
     * @param orderedPaths non-null List<List<UUID>>
     * @param minSupport minimum frequency
     * @param itemFreq  pre-computed frequencies (null = compute from orderedPaths)
     */
    public static FPTreeImpl fromOrderedPaths(List<List<UUID>> orderedPaths,
                                              int minSupport,
                                              Map<UUID, Integer> itemFreq) {
        // Frequency computation
        Map<UUID, Integer> rawFreq = new LinkedHashMap<>();
        if (itemFreq != null) {
            rawFreq.putAll(itemFreq);
        } else {
            for (List<UUID> path : orderedPaths) {
                if (path == null) continue;
                for (UUID item : path) {
                    if (item != null) rawFreq.merge(item, 1, Integer::sum);
                }
            }
        }

        Map<UUID, Integer> frequentFreq = new LinkedHashMap<>();
        for (Map.Entry<UUID, Integer> e : rawFreq.entrySet()) {
            if (e.getValue() >= minSupport) {
                frequentFreq.put(e.getKey(), e.getValue());
            }
        }

        // Build the skeleton with the new 2-arg constructor
        FPTreeImpl tree = new FPTreeImpl(frequentFreq, orderedPaths.size());

        if (tree.itemFrequency.isEmpty()) return tree;

        // F-List
        List<UUID> fList = tree.itemFrequency.entrySet().stream()
                .sorted((a, b) -> {
                    int cmp = Integer.compare(b.getValue(), a.getValue());
                    if (cmp != 0) return cmp;
                    return a.getKey().toString().compareTo(b.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();

        Map<UUID, Integer> fRank = new HashMap<>();
        for (int i = 0; i < fList.size(); i++) fRank.put(fList.get(i), i);

        // Insert ordered paths
        for (List<UUID> path : orderedPaths) {
            if (path == null) continue;
            List<UUID> ordered = path.stream()
                    .filter(tree.itemFrequency::containsKey)
                    .sorted(Comparator.comparingInt(fRank::get))
                    .toList();
            if (ordered.isEmpty()) continue;
            tree.insertPath(ordered, 1);
        }
        return tree;
    }

    /**
     * Package-visible constructor used by {@link #fromOrderedPaths}.
     * Initializes the skeleton (header table, F-List) without inserting paths.
     */
    FPTreeImpl(Map<UUID, Integer> frequentFreq, int txCount) {
        this.minSupport = 0;
        this.transactionCount = txCount;
        this.itemFrequency = new LinkedHashMap<>(frequentFreq);
        this.root = new FPNodeImpl();
        this.headerTable = new LinkedHashMap<>();
    }

    /**
     * Insert one ordered item list as a path into the tree, incrementing counts.
     * Also maintains header table node links.
     */
    private void insertPath(List<UUID> items, int count) {
        FPNodeImpl current = root;
        for (UUID item : items) {
            Map<UUID, FPNodeImpl> children = current.getChildren();
            FPNodeImpl next = children.get(item);
            if (next == null) {
                next = new FPNodeImpl(item);
                next.setParent(current);
                children.put(item, next);
                if (!headerTable.containsKey(item)) {
                    headerTable.put(item, next);
                } else {
                    FPNodeImpl tail = headerTable.get(item);
                    while (tail.getNodeLink() != null) tail = tail.getNodeLink();
                    tail.setNodeLink(next);
                }
            }
            next.incrementCount(count);
            current = next;
        }
    }

    /**
     * True if tree has at most one child per node (single path).
     * Used to short-circuit mining with power-set generation.
     */
    public boolean isSinglePath() {
        return isSinglePath(root);
    }

    private boolean isSinglePath(FPNodeImpl node) {
        int nChildren = node.getChildren().size();
        if (nChildren == 0) return true;
        if (nChildren > 1) return false;
        return isSinglePath(node.getChildren().values().iterator().next());
    }

    /** All frequent items in this tree (keySet of header table). */
    public Set<UUID> getItems() {
        return headerTable.keySet();
    }

    /** First node in header table for a given item. */
    public FPNodeImpl getHeaderNode(UUID item) {
        return headerTable.get(item);
    }

    /** Iterate all nodes that contain a given item (via header table links). */
    public Iterable<FPNodeImpl> nodesFor(UUID item) {
        return () -> new Iterator<>() {
            private FPNodeImpl current = headerTable.get(item);
            @Override public boolean hasNext() { return current != null; }
            @Override public FPNodeImpl next() {
                FPNodeImpl result = current;
                current = current.getNodeLink();
                return result;
            }
        };
    }

    /** Total count (support) of an item across the entire tree. */
    public int supportOf(UUID item) {
        int sum = 0;
        for (FPNodeImpl n : nodesFor(item)) sum += n.getCount();
        return sum;
    }
}