package com.example.recommendation.fptree;

import lombok.Getter;
import lombok.Setter;

import java.util.*;

/**
 * FP-Tree Node — correct implementation.
 *
 * Each node stores:
 * - item: product UUID (null for root)
 * - count: frequency of this node's prefix path across all transactions
 * - parent: parent node (null for root)
 * - children: Map<ItemId → Node>, for O(1) child lookup
 * - nodeLink: link to next node with the same item (traverses header table)
 *
 * Thread-safety note: this class is NOT thread-safe — use within single-threaded mining.
 */
@Getter
@Setter
public class FPNodeImpl {
    private UUID item;
    private int count;
    private FPNodeImpl parent;
    private Map<UUID, FPNodeImpl> children;
    private FPNodeImpl nodeLink; // next node with same item (for header table traversal)

    public FPNodeImpl() {
        this.children = new HashMap<>();
        this.count = 0;
    }

    public FPNodeImpl(UUID item) {
        this();
        this.item = item;
        this.count = 1;
    }

    /**
     * Add a transaction (already sorted by frequency descending) into this subtree.
     * Creates missing nodes along the path; increments count on existing nodes.
     */
    public void addPath(List<UUID> items, int countToAdd) {
        insertPath(items, countToAdd);
    }

    /**
     * Insert an ordered item list as a path into this subtree.
     * <ul>
     *   <li>If a child for the item already exists → increment its count.</li>
     *   <li>If not → create a new child node.</li>
     * </ul>
     * This ensures that inserting the same path multiple times accumulates
     * the count on the same node (critical for conditional FP-Tree construction
     * where multiple paths share the same prefix).
     */
    public void insertPath(List<UUID> items, int countToAdd) {
        if (items == null || items.isEmpty()) return;
        FPNodeImpl current = this;
        for (UUID item : items) {
            Map<UUID, FPNodeImpl> children = current.getChildren();
            FPNodeImpl next = children.get(item);
            if (next == null) {
                next = new FPNodeImpl(item);
                next.setParent(current);
                next.setCount(countToAdd);
                children.put(item, next);
            } else {
                next.incrementCount(countToAdd);
            }
            current = next;
        }
    }

    public void incrementCount(int delta) {
        this.count += delta;
    }

    public boolean isRoot() {
        return item == null;
    }

    /** Build ordered prefix path from this node up to root (excluding root). */
    public List<UUID> getPrefixPath() {
        List<UUID> path = new ArrayList<>();
        FPNodeImpl node = this.getParent();
        while (node != null && !node.isRoot()) {
            path.add(node.getItem());
            node = node.getParent();
        }
        return path;
    }

    @Override
    public String toString() {
        return "FPNode[item=" + (item != null ? item.toString().substring(0, 8) : "ROOT")
                + ", count=" + count
                + ", children=" + children.size()
                + "]";
    }
}