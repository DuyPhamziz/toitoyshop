package com.example.recommendation.service;

import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.recommendation.entity.ProductRecommendation;
import com.example.recommendation.fptree.FPNode;
import com.example.recommendation.fptree.FPTree;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * FP-Growth Service - Triển khai thuật toán FP-Growth cho Market Basket Analysis
 *
 * ==================== GIẢI THÍCH THUẬT TOÁN FP-GROWTH ====================
 *
 * FP-Growth (Frequent Pattern Growth) là thuật toán khai phá luật kết hợp
 * do Han et al. đề xuất năm 2000. Thuật toán này khắc phục nhược điểm của Apriori
 * (phải generate nhiều candidate itemsets) bằng cách sử dụng cấu trúc FP-Tree.
 *
 * CÁC BƯỚC CỦA FP-GROWTH:
 *
 * Bước 1: DATA PREPARATION - Chuẩn bị dữ liệu
 *   - Lấy tất cả Order_detail từ các đơn hàng COMPLETED
 *   - Gom nhóm theo order_id để tạo thành các Transactions
 *   - Mỗi Transaction = danh sách product_id trong một đơn hàng
 *
 * Bước 2: FREQUENT PATTERN MINING - Tìm tập phổ biến
 *   a) Đếm frequency của mỗi item
 *   b) Lọc bỏ items có support < minSupport
 *   c) Sắp xếp items theo frequency giảm dần -> F-List
 *   d) Xây dựng FP-Tree từ transactions đã sắp xếp
 *
 * Bước 3: PATTERN GENERATION - Sinh patterns từ FP-Tree
 *   - Nếu FP-Tree là single path: sinh tất cả combinations
 *   - Nếu có branching: đệ quy cho từng conditional pattern base
 *
 * Bước 4: RULE GENERATION - Sinh luật kết hợp
 *   - Từ frequent itemsets, sinh association rules
 *   - Confidence(A -> B) = Support(A ∪ B) / Support(A)
 *
 * Bước 5: STORAGE - Lưu vào database
 *   - Lưu các luật có confidence >= minConfidence
 *   - Phục vụ API gợi ý sản phẩm
 *
 * ĐỘ PHỨC TẠP:
 * - Time: O(n * m) với n = số transactions, m = số items trong cây
 * - Space: O(n * m) cho FP-Tree
 *
 * SO SÁNH VỚI APRIORI:
 * - Apriori: Scan database nhiều lần (nhiều passes), generate candidates
 * - FP-Growth: Chỉ scan 2 lần, không generate candidates
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FPGrowthService {

    private final TransactionRepository transactionRepository;
    private final ProductRecommendationRepository recommendationRepository;
    private final ProductRepository productRepository;

    @Value("${app.recommendation.min-support:2}")
    private int minSupport;

    @Value("${app.recommendation.min-confidence:0.1}")
    private double minConfidence;

    @Value("${app.recommendation.max-recommendations:10}")
    private int maxRecommendations;

    /**
     * Chạy thuật toán FP-Growth để tạo product recommendations
     *
     * @return số lượng recommendations đã tạo
     */
    @Transactional
    public int runMining() {
        log.info("Starting FP-Growth mining with minSupport={}, minConfidence={}", minSupport, minConfidence);

        // ==================== BƯỚC 1: DATA PREPARATION ====================
        // Lấy tất cả transactions từ completed orders
        List<Set<UUID>> transactions = prepareTransactions();
        log.info("Loaded {} transactions from completed orders", transactions.size());

        if (transactions.isEmpty()) {
            log.warn("No transactions found. Cannot run FP-Growth.");
            return 0;
        }

        // ==================== BƯỚC 2: BUILD FP-TREE ====================
        // Xây dựng FP-Tree từ transactions
        // FP-Tree sẽ nén tất cả transactions vào một cấu trúc cây compact
        FPTree fpTree = new FPTree(transactions, minSupport);
        log.info("FP-Tree built with {} frequent items in header table", fpTree.getItems().size());

        // ==================== BƯỚC 3: FIND FREQUENT PATTERNS ====================
        // Tìm tất cả frequent itemsets
        // Sử dụng thuật toán FP-Growth đệ quy
        Map<Set<UUID>, Integer> frequentPatterns = findFrequentPatterns(fpTree);
        log.info("Found {} frequent patterns", frequentPatterns.size());

        // ==================== BƯỚC 4: GENERATE ASSOCIATION RULES ====================
        // Sinh association rules từ frequent patterns
        List<AssociationRule> rules = generateAssociationRules(frequentPatterns);
        log.info("Generated {} association rules", rules.size());

        // ==================== BƯỚC 5: SAVE TO DATABASE ====================
        // Lưu các recommendations vào database
        int savedCount = saveRecommendations(rules);
        log.info("Saved {} recommendations to database", savedCount);

        return savedCount;
    }

    /**
     * BƯỚC 1: Chuẩn bị dữ liệu từ database
     *
     * Lấy tất cả Order_detail từ các đơn hàng COMPLETED
     * Gom nhóm theo order_id để tạo transactions
     */
    private List<Set<UUID>> prepareTransactions() {
        // Query lấy tất cả product_id từ completed orders
        // Mỗi row chứa: (order_id, product_id)
        List<Object[]> rows = transactionRepository.findAllTransactions();

        // Gom nhóm theo order_id
        Map<UUID, Set<UUID>> orderItems = new HashMap<>();

        for (Object[] row : rows) {
            UUID orderId = (UUID) row[0];
            UUID productId = (UUID) row[1];

            // Thêm product vào transaction của order đó
            // Dùng Set để tránh duplicate product trong cùng một order
            orderItems.computeIfAbsent(orderId, k -> new HashSet<>()).add(productId);
        }

        // Chỉ lấy các transaction có >= 2 sản phẩm
        // (vì không thể gợi ý "mua cùng" với chỉ 1 sản phẩm)
        return orderItems.values().stream()
                .filter(items -> items.size() >= 2)
                .toList();
    }

    /**
     * BƯỚC 3: Tìm tất cả frequent patterns sử dụng FP-Growth
     *
     * Thuật toán FP-Growth chính:
     *
     * function FP-Growth(Tree, α):
     *     if Tree is a single path:
     *         // Nếu cây là một đường thẳng, sinh tất cả combinations
     *         for each combination β of nodes in path:
     *             generate pattern β ∪ α with support = min support of nodes in β
     *     else:
     *         // Nếu cây có nhiều nhánh, xử lý từng item trong header table
     *         for each item i in header table of Tree:
     *             generate pattern β = i ∪ α with support = i.support
     *             construct β's conditional pattern base
     *             construct β's conditional FP-Tree Treeβ
     *             if Treeβ is not empty:
     *                 FP-Growth(Treeβ, β)
     */
    private Map<Set<UUID>, Integer> findFrequentPatterns(FPTree fpTree) {
        Map<Set<UUID>, Integer> patterns = new HashMap<>();

        // Duyệt qua từng item trong header table (theo thứ tự giảm frequency)
        for (UUID item : fpTree.getItems()) {
            // Tạo pattern với item hiện tại
            Set<UUID> pattern = new HashSet<>();
            pattern.add(item);

            // Lấy support của item này (tổng count của tất cả nodes có item này)
            int support = getItemSupport(fpTree, item);
            patterns.put(pattern, support);

            // Xây dựng conditional pattern base
            List<Set<UUID>> conditionalPatternBase = buildConditionalPatternBase(fpTree, item);

            if (!conditionalPatternBase.isEmpty()) {
                // Xây dựng conditional FP-Tree
                FPTree conditionalTree = new FPTree(conditionalPatternBase, minSupport);

                // Đệ quy tìm các patterns mở rộng
                // Nếu conditional tree không rỗng, tiếp tục khai phá
                if (!conditionalTree.getItems().isEmpty()) {
                    mineConditionalTree(conditionalTree, pattern, patterns);
                }
            }
        }

        return patterns;
    }

    /**
     * Đệ quy khai phá conditional FP-Tree
     *
     * @param patternPrefix Pattern hiện tại (đã có prefix)
     * @param patterns Map để lưu tất cả frequent patterns tìm được
     */
    private void mineConditionalTree(FPTree tree, Set<UUID> patternPrefix,
                                      Map<Set<UUID>, Integer> patterns) {

        // Duyệt qua từng item trong header table của conditional tree
        for (UUID item : tree.getItems()) {
            // Tạo pattern mới = patternPrefix + item
            Set<UUID> newPattern = new HashSet<>(patternPrefix);
            newPattern.add(item);

            // Lấy support của pattern mới
            int support = getItemSupport(tree, item);
            patterns.put(newPattern, support);

            // Xây dựng conditional pattern base cho item mới
            List<Set<UUID>> conditionalPatternBase = buildConditionalPatternBase(tree, item);

            if (!conditionalPatternBase.isEmpty()) {
                // Xây dựng conditional FP-Tree mới
                FPTree conditionalTree = new FPTree(conditionalPatternBase, minSupport);

                if (!conditionalTree.getItems().isEmpty()) {
                    // Đệ quy tiếp
                    mineConditionalTree(conditionalTree, newPattern, patterns);
                }
            }
        }
    }

    /**
     * Xây dựng Conditional Pattern Base cho một item
     *
     * Conditional Pattern Base = tất cả prefix paths kết thúc với item đó
     *
     * Ví dụ:
     * Giả sử FP-Tree có cấu trúc:
     *       Root
     *       /  \
     *      A    B
     *      |    |
     *      C    C
     *      |
     *      E
     *
     * Với item = E:
     * Conditional Pattern Base = {A, C, E}, {B, C, E} = {A, C}, {B, C}
     * (prefix paths từ Root đến E)
     */
    private List<Set<UUID>> buildConditionalPatternBase(FPTree fpTree, UUID item) {
        List<Set<UUID>> patternBase = new ArrayList<>();

        // Lấy tất cả nodes có item này (duyệt qua nodeLink)
        List<FPNode> nodes = fpTree.getAllNodesForItem(item);

        // Với mỗi node, đi ngược lên root để lấy prefix path
        for (FPNode node : nodes) {
            Set<UUID> prefixPath = new HashSet<>();
            FPNode current = node.getParent();

            // Đi ngược từ node cha lên root
            while (current != null && !current.isRoot()) {
                prefixPath.add(current.getItem());
                current = current.getParent();
            }

            // Thêm prefix path vào conditional pattern base
            // Nhân với count của node để phản ánh số lần xuất hiện
            if (!prefixPath.isEmpty()) {
                for (int i = 0; i < node.getCount(); i++) {
                    patternBase.add(new HashSet<>(prefixPath));
                }
            }
        }

        return patternBase;
    }

    /**
     * Lấy support (tổng count) của một item trong FP-Tree
     */
    private int getItemSupport(FPTree fpTree, UUID item) {
        // Tổng count của tất cả nodes có item này
        int totalCount = 0;
        List<FPNode> nodes = fpTree.getAllNodesForItem(item);
        for (FPNode node : nodes) {
            totalCount += node.getCount();
        }
        return totalCount;
    }

    /**
     * BƯỚC 4: Sinh Association Rules từ Frequent Patterns
     *
     * Association Rule: A -> B (nếu mua A, sẽ mua B)
     *
     * Confidence(A -> B) = Support(A ∪ B) / Support(A)
     *
     * Lift(A -> B) = Confidence(A -> B) / Support(B)
     *     - Lift > 1: A và B có tương quan positive
     *     - Lift = 1: Độc lập
     *     - Lift < 1: Tương quan negative
     */
    private List<AssociationRule> generateAssociationRules(Map<Set<UUID>, Integer> frequentPatterns) {
        List<AssociationRule> rules = new ArrayList<>();

        // Với mỗi frequent pattern, sinh các rules
        for (Map.Entry<Set<UUID>, Integer> entry : frequentPatterns.entrySet()) {
            Set<UUID> itemset = entry.getKey();
            int itemsetSupport = entry.getValue();

            // Chỉ sinh rules từ itemsets có >= 2 items
            if (itemset.size() < 2) continue;

            // Chuyển set thành list để dễ xử lý
            List<UUID> items = new ArrayList<>(itemset);

            // Sinh tất cả các cách chia itemset thành antecedent và consequent
            // Ví dụ: {A, B, C} -> {A}->{B,C}, {B}->{A,C}, {C}->{A,B}, {A,B}->{C}, ...
            int totalSubsets = (1 << items.size()) - 2; // Trừ 0 và full set

            for (int i = 1; i <= totalSubsets; i++) {
                Set<UUID> antecedent = new HashSet<>();
                Set<UUID> consequent = new HashSet<>();

                // Sinh subset
                for (int j = 0; j < items.size(); j++) {
                    if ((i & (1 << j)) != 0) {
                        antecedent.add(items.get(j));
                    } else {
                        consequent.add(items.get(j));
                    }
                }

                // Bỏ qua nếu antecedent hoặc consequent trống
                if (antecedent.isEmpty() || consequent.isEmpty()) continue;

                // Tính confidence
                Integer antecedentSupport = frequentPatterns.get(antecedent);
                if (antecedentSupport == null || antecedentSupport == 0) continue;

                double confidence = (double) itemsetSupport / antecedentSupport;

                // Chỉ giữ rules có confidence >= minConfidence
                if (confidence >= minConfidence) {
                    // Tính lift
                    Integer consequentSupport = frequentPatterns.get(consequent);
                    double lift = consequentSupport != null
                            ? confidence / ((double) consequentSupport / frequentPatterns.values().stream().mapToInt(Integer::intValue).sum())
                            : 1.0;

                    rules.add(new AssociationRule(
                            antecedent,
                            consequent,
                            itemsetSupport,
                            antecedentSupport,
                            confidence,
                            lift
                    ));
                }
            }
        }

        // Sắp xếp theo confidence giảm dần
        rules.sort((r1, r2) -> Double.compare(r2.confidence(), r1.confidence()));

        return rules;
    }

    /**
     * BƯỚC 5: Lưu recommendations vào database
     *
     * Với mỗi rule A -> B, lưu:
     * - product_id = A (sản phẩm đã mua)
     * - recommended_product_id = B (sản phẩm gợi ý)
     * - confidence = confidence của rule
     */
    private int saveRecommendations(List<AssociationRule> rules) {
        // Xóa recommendations cũ
        recommendationRepository.deleteAllInBatch();

        List<ProductRecommendation> recommendations = new ArrayList<>();

        for (AssociationRule rule : rules) {
            // Chỉ lấn đầu tiên của consequent (gợi ý 1 sản phẩm)
            // Hoặc có thể lấy tất cả nếu muốn
            UUID recommendedProduct = rule.consequent().iterator().next();

            // Với mỗi item trong antecedent, tạo một recommendation
            for (UUID antecedentItem : rule.antecedent()) {
                ProductRecommendation rec = ProductRecommendation.builder()
                        .productId(antecedentItem)
                        .recommendedProductId(recommendedProduct)
                        .confidence(rule.confidence())
                        .lift(rule.lift())
                        .source("ORDER")
                        .build();
                recommendations.add(rec);
            }
        }

        // Giới hạn số lượng recommendations
        if (recommendations.size() > maxRecommendations) {
            recommendations = recommendations.subList(0, maxRecommendations);
        }

        recommendationRepository.saveAll(recommendations);
        return recommendations.size();
    }

    /**
     * Lấy recommendations cho một sản phẩm cụ thể
     */
    public List<Product> getRecommendationsForProduct(UUID productId) {
        List<ProductRecommendation> recommendations =
                recommendationRepository.findTopByProductIdOrderByConfidenceDesc(productId);

        if (recommendations.isEmpty()) {
            return Collections.emptyList();
        }

        // Lấy danh sách product IDs cần gợi ý
        List<UUID> recommendedIds = recommendations.stream()
                .map(ProductRecommendation::getRecommendedProductId)
                .toList();

        // Lấy thông tin sản phẩm từ database
        return productRepository.findAllById(recommendedIds);
    }

    /**
     * Lấy recommendations cho nhiều sản phẩm (ví dụ: giỏ hàng)
     */
    public List<Product> getRecommendationsForProducts(List<UUID> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Collections.emptyList();
        }

        // Lấy tất cả recommendations cho các sản phẩm trong giỏ
        List<ProductRecommendation> allRecommendations = recommendationRepository
                .findByProductIdInOrderByConfidenceDesc(productIds);

        if (allRecommendations.isEmpty()) {
            return Collections.emptyList();
        }

        // Lọc bỏ các sản phẩm đã có trong giỏ
        Set<UUID> existingProducts = new HashSet<>(productIds);
        List<UUID> recommendedIds = allRecommendations.stream()
                .map(ProductRecommendation::getRecommendedProductId)
                .filter(id -> !existingProducts.contains(id))
                .distinct()
                .toList();

        if (recommendedIds.isEmpty()) {
            return Collections.emptyList();
        }

        return productRepository.findAllById(recommendedIds);
    }

    /**
     * Inner class để biểu diễn Association Rule
     */
    private record AssociationRule(
            Set<UUID> antecedent,     // A trong A -> B
            Set<UUID> consequent,    // B trong A -> B
            int support,             // Support(A ∪ B)
            int antecedentSupport,   // Support(A)
            double confidence,       // Confidence(A -> B)
            double lift              // Lift(A -> B)
    ) {
    }
}
