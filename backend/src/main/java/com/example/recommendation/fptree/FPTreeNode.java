package com.example.recommendation.fptree;

import java.util.*;

/**
 * Lightweight, immutable view over an {@link FPNodeImpl} tree node.
 *
 * <p>All public methods are pass-throughs to the underlying {@code FPNodeImpl}
 * with no reflection overhead. The root node (item = null) is handled explicitly.
 *
 * <p>This class is <b>NOT thread-safe</b> — use within a single mining run only.
 */
public final class FPTreeNode {

    private final FPNodeImpl impl;

    // ─── Constructors (package-private) ───────────────────────────────

    /** Root node — wraps a new empty FPNodeImpl. */
    FPTreeNode() {
        this.impl = new FPNodeImpl();
    }

    /** Leaf node for the given item. */
    FPTreeNode(UUID item) {
        this.impl = new FPNodeImpl(item);
    }

    /** Wrap an existing FPNodeImpl (never null). */
    FPTreeNode(FPNodeImpl impl) {
        this.impl = Objects.requireNonNull(impl, "impl must not be null");
    }

    /** Package-visible accessor for the raw impl (used by FPTreeCore). */
    FPNodeImpl raw() {
        return impl;
    }

    // ─── Package-visible static factories (for FPTreeCore) ────────────

    /** Create a new leaf node for the given item. */
    static FPTreeNode leaf(UUID item) {
        return new FPTreeNode(item);
    }

    /** Create the root node of an FP-Tree. */
    static FPTreeNode rootNode() {
        return new FPTreeNode();
    }

    // ─── Public accessors ─────────────────────────────────────────────

    /** The product UUID stored at this node, or null for root. */
    public UUID getItem() {
        return impl.getItem();
    }

    /** Prefix-path frequency count at this node. Root returns 0. */
    public int getCount() {
        return impl.getCount();
    }

    /** Parent node, or null for root. */
    public FPTreeNode getParent() {
        FPNodeImpl p = impl.getParent();
        return p == null ? null : new FPTreeNode(p);
    }

    /**
     * Children map: product UUID → child node.
     * Returns an unmodifiable view for read access.
     */
    public Map<UUID, FPTreeNode> getChildren() {
        Map<UUID, FPTreeNode> result = new HashMap<>();
        for (Map.Entry<UUID, FPNodeImpl> e : impl.getChildren().entrySet()) {
            result.put(e.getKey(), new FPTreeNode(e.getValue()));
        }
        return Collections.unmodifiableMap(result);
    }

    /**
     * Package-visible: returns the mutable underlying children map.
     * Used only by {@link FPTreeCore} during tree construction.
     */
    Map<UUID, FPNodeImpl> rawChildren() {
        return impl.getChildren();
    }

    /** Next node with the same item (header-table traversal link), or null. */
    public FPTreeNode getNodeLink() {
        FPNodeImpl link = impl.getNodeLink();
        return link == null ? null : new FPTreeNode(link);
    }

    /** True when this is the root node (item is null). */
    public boolean isRoot() {
        return impl.isRoot();
    }

    // ─── Mutations (used during tree construction only) ──────────────

    public void setParent(FPTreeNode parent) {
        impl.setParent(parent == null ? null : parent.impl);
    }

    public void setNodeLink(FPTreeNode link) {
        impl.setNodeLink(link == null ? null : link.impl);
    }

    public void setCount(int count) {
        impl.setCount(count);
    }

    public void incrementCount(int delta) {
        impl.incrementCount(delta);
    }

    // ─── Helpers ─────────────────────────────────────────────────────

    /**
     * Build the ordered prefix path from this node up to (but excluding) root.
     * Items are in root-to-leaf order.
     */
    public List<UUID> getPrefixPath() {
        return impl.getPrefixPath();
    }

    /**
     * Add an already-ordered item list as a child path.
     * Creates missing nodes; increments counts on existing nodes.
     */
    public void addPath(List<UUID> items, int countToAdd) {
        impl.addPath(items, countToAdd);
    }

    @Override
    public String toString() {
        return "FPTreeNode[item=" + (impl.getItem() != null
                ? impl.getItem().toString().substring(0, Math.min(8, impl.getItem().toString().length()))
                : "ROOT")
                + ", count=" + impl.getCount()
                + ", children=" + impl.getChildren().size()
                + "]";
    }
}
