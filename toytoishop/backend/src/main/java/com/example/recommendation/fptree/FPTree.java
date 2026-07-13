package com.example.recommendation.fptree;

import lombok.Getter;

import java.util.*;

/**
 * FP-Tree (Frequent Pattern Tree) - Cấu trúc dữ liệu chính của thuật toán FP-Growth
 *
 * ==================== GIẢI THÍCH FP-TREE ====================
 *
 * FP-Tree là một cấu trúc dữ liệu cây (tree) được thiết kế để nén thông tin
 * từ tập giao dịch (transactions) mà không cần sinh candidate patterns.
 *
 * CẤU TRÚC FP-TREE:
 * 1. Root node: Node gốc đại diện cho null
 * 2. Header Table: Bảng header chứa items theo thứ tự giảm dần của frequency
 * 3. Tree nodes: Các node chứa item và count
 * 4. Node links: Các link nối các node cùng item
 *
 * TẠI SAO FP-TREE HIỆU QUẢ:
 * - Compression: Các transaction có prefix chung sẽ được merge vào cùng nhánh
 * - No candidate generation: Không cần generate candidate itemsets như Apriori
 * - Divide and conquer: Chia nhỏ problem thành các sub-problems nhỏ hơn
 *
 * VÍ DỤ:
 * Transactions:
 *   T1: {A, B, E}
 *   T2: {B, C, E}
 *   T3: {A, B, D, E}
 *   T4: {A, C, E}
 *   T5: {A, B, C, E}
 *
 * FP-Tree sẽ nén tất cả transactions thành một cây duy nhất,
 * với các prefix chung được chia sẻ.
 */
@Getter
public class FPTree {

    // Root node - đại diện cho null, không chứa item
    private final FPNode root;

    // Header Table: Map từ item -> node đầu tiên có item đó trong cây
    // Dùng để dễ dàng duyệt qua tất cả các node của một item
    private final Map<UUID, FPNode> headerTable;

    // Minimum support threshold - dùng để filter items không đủ frequent
    private final int minSupport;

    // Item frequency map: item -> tổng số lần xuất hiện trong tất cả transactions
    private final Map<UUID, Integer> itemFrequency;

    public FPTree(List<Set<UUID>> transactions, int minSupport) {
        this.root = new FPNode(); // Root với item = null
        this.headerTable = new HashMap<>();
        this.minSupport = minSupport;

        // Bước 1: Đếm frequency của mỗi item trong tất cả transactions
        this.itemFrequency = countItemFrequency(transactions);

        // Bước 2: Lọc chỉ giữ items có support >= minSupport
        // Bước 3: Sắp xếp items theo thứ tự giảm dần của frequency (F-list)
        List<UUID> frequentItems = getFrequentItemsSorted();

        // Bước 4: Xây dựng FP-Tree từ các transactions đã được sắp xếp
        buildTree(transactions, frequentItems);
    }

    /**
     * Bước 1: Đếm frequency của mỗi item trong tất cả transactions
     * Đếm tổng số lần xuất hiện của mỗi product trong tất cả orders
     */
    private Map<UUID, Integer> countItemFrequency(List<Set<UUID>> transactions) {
        Map<UUID, Integer> frequency = new HashMap<>();

        for (Set<UUID> transaction : transactions) {
            for (UUID item : transaction) {
                frequency.merge(item, 1, Integer::sum);
            }
        }

        return frequency;
    }

    /**
     * Bước 2 & 3: Lọc và sắp xếp items theo frequency giảm dần
     * Tạo F-List (Frequent Items List)
     *
     * @return Danh sách items có support >= minSupport, sắp xếp theo frequency giảm dần
     */
    private List<UUID> getFrequentItemsSorted() {
        return itemFrequency.entrySet().stream()
                .filter(entry -> entry.getValue() >= minSupport)
                .sorted((e1, e2) -> {
                    // Sắp xếp theo frequency giảm dần
                    int freqCompare = e2.getValue().compareTo(e1.getValue());
                    if (freqCompare != 0) return freqCompare;
                    // Nếu frequency bằng, sắp xếp theo UUID để đảm bảo deterministic
                    return e1.getKey().toString().compareTo(e2.getKey().toString());
                })
                .map(Map.Entry::getKey)
                .toList();
    }

    /**
     * Bước 4: Xây dựng FP-Tree từ transactions
     *
     * Với mỗi transaction:
     * 1. Lọc chỉ giữ các items có trong F-List (frequent items)
     * 2. Sắp xếp theo thứ tự F-List (giảm dần frequency)
     * 3. Thêm vào cây theo thứ tự đó
     */
    private void buildTree(List<Set<UUID>> transactions, List<UUID> frequentItems) {
        // Tạo lookup map: item -> index trong frequentItems list
        Map<UUID, Integer> itemOrder = new HashMap<>();
        for (int i = 0; i < frequentItems.size(); i++) {
            itemOrder.put(frequentItems.get(i), i);
        }

        // Xử lý từng transaction
        for (Set<UUID> transaction : transactions) {
            // Lọc chỉ giữ frequent items
            List<UUID> filteredItems = transaction.stream()
                    .filter(itemFrequency::containsKey)
                    .filter(item -> itemFrequency.get(item) >= minSupport)
                    .toList();

            // Sắp xếp theo thứ tự giảm dần của frequency (theo F-List)
            filteredItems.sort((a, b) -> {
                int freqA = itemFrequency.get(a);
                int freqB = itemFrequency.get(b);
                if (freqA != freqB) return Integer.compare(freqB, freqA);
                return a.toString().compareTo(b.toString());
            });

            // Thêm vào cây
            if (!filteredItems.isEmpty()) {
                root.addTransaction(filteredItems, 1);

                // Cập nhật header table
                for (UUID item : filteredItems) {
                    // Nếu item chưa có trong header table, thêm node đầu tiên
                    // Nếu đã có, nối node mới vào nodeLink
                    FPNode itemNode = findNode(root, item);
                    if (itemNode != null) {
                        if (!headerTable.containsKey(item)) {
                            headerTable.put(item, itemNode);
                        } else {
                            // Nối vào cuối linked list
                            FPNode lastNode = headerTable.get(item);
                            while (lastNode.getNodeLink() != null) {
                                lastNode = lastNode.getNodeLink();
                            }
                            lastNode.setNodeLink(itemNode);
                        }
                    }
                }
            }
        }
    }

    /**
     * Tìm node có item cụ thể trong cây (duyệt từ root)
     */
    private FPNode findNode(FPNode node, UUID item) {
        if (node.getChildren().containsKey(item)) {
            return node.getChildren().get(item);
        }
        for (FPNode child : node.getChildren().values()) {
            FPNode found = findNode(child, item);
            if (found != null) return found;
        }
        return null;
    }

    /**
     * Kiểm tra xem cây có phải là single path không
     * (tức là mỗi node chỉ có tối đa 1 child)
     *
     * @return true nếu là single path, false nếu có branching
     */
    public boolean isSinglePath() {
        return isSinglePath(root);
    }

    private boolean isSinglePath(FPNode node) {
        int childCount = node.getChildren().size();
        if (childCount == 0) return true;
        if (childCount > 1) return false;
        // Chỉ có 1 child, tiếp tục kiểm tra
        return isSinglePath(node.getChildren().values().iterator().next());
    }

    /**
     * Lấy tất cả các items trong header table
     */
    public Set<UUID> getItems() {
        return headerTable.keySet();
    }

    /**
     * Lấy node đầu tiên có item trong header table
     */
    public FPNode getHeaderNode(UUID item) {
        return headerTable.get(item);
    }

    /**
     * Lấy tất cả các node có cùng item bằng cách duyệt qua nodeLink
     */
    public List<FPNode> getAllNodesForItem(UUID item) {
        List<FPNode> nodes = new ArrayList<>();
        FPNode node = headerTable.get(item);
        while (node != null) {
            nodes.add(node);
            node = node.getNodeLink();
        }
        return nodes;
    }
}
