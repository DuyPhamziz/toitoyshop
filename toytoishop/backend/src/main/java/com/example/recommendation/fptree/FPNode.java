package com.example.recommendation.fptree;

import lombok.Getter;
import lombok.Setter;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * FP-Tree Node - Node trong cấu trúc FP-Tree
 *
 * FP-Tree (Frequent Pattern Tree) là một cây prefix-tree lưu trữ các tập phổ biến
 * theo cách compact. Mỗi node chứa:
 * - item: Mã sản phẩm (product_id)
 * - count: Số lần item xuất hiện trong các transaction chứa prefix path
 * - parent: Node cha
 * - children: Các node con
 * - nodeLink: Link đến node tiếp theo có cùng item (dùng để duyệt qua tất cả các node của một item)
 */
@Getter
@Setter
public class FPNode {
    // Item (product_id) được đại diện bởi node này
    private UUID item;

    // Count: Số lần item này xuất hiện trong tất cả các transaction đi qua node này
    // Đây là "count" trong thuật toán FP-Growth, không phải support
    private int count;

    // Parent node - để có thể đi ngược từ leaf về root
    private FPNode parent;

    // Children: Map từ item -> node con, dùng HashMap để lookup O(1)
    private Map<UUID, FPNode> children;

    // Node link: Link đến node tiếp theo có cùng item trong header table
    // Dùng để duyệt qua tất cả các occurrence của một item
    private FPNode nodeLink;

    public FPNode() {
        this.children = new HashMap<>();
        this.count = 0;
    }

    public FPNode(UUID item) {
        this();
        this.item = item;
    }

    /**
     * Thêm một transaction vào cây
     * @param items Danh sách items theo thứ tự đã được lọc (chỉ giữ items có support >= minSupport)
     * @param count Số lượng (thường là 1 cho mỗi transaction, nhưng có thể >1 nếu quantity > 1)
     */
    public void addTransaction(java.util.List<UUID> items, int count) {
        FPNode current = this;

        for (UUID item : items) {
            // Nếu con đã tồn tại, tăng count
            if (current.getChildren().containsKey(item)) {
                current = current.getChildren().get(item);
                current.incrementCount(count);
            } else {
                // Tạo node mới
                FPNode newNode = new FPNode(item);
                newNode.setCount(count);
                newNode.setParent(current);
                current.getChildren().put(item, newNode);
                current = newNode;
            }
        }
    }

    public void incrementCount(int delta) {
        this.count += delta;
    }

    /**
     * Kiểm tra node có phải là root không
     */
    public boolean isRoot() {
        return item == null;
    }
}
