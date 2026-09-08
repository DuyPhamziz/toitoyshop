package com.example.admin.controller;

import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.common.dto.ApiResponse;
import com.example.common.util.VmFormatUtils;
import com.example.order.entity.Order;
import com.example.order.entity.OrderItem;
import com.example.order.entity.Payment;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentRepository;
import com.example.product.entity.ProductView;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductViewRepository;
import com.example.product.service.ProductCleanupService;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import com.example.review.dto.CommentResponse;
import com.example.review.service.CommunityService;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class AdminGovernanceController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ProductRepository productRepository;
        private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
        private final PaymentRepository paymentRepository;
    private final ProductViewRepository productViewRepository;
    private final RecommendationMiningCoordinator recommendationMiningCoordinator;
        private final ProductCleanupService productCleanupService;
    private final CommunityService communityService;
    private final com.example.admin.service.ExcelExportService excelExportService;

    @GetMapping("/reports/orders/export")
    public ResponseEntity<org.springframework.core.io.InputStreamResource> exportOrdersExcel() {
        java.io.ByteArrayInputStream in = excelExportService.exportOrdersCsv();
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=bao_cao_don_hang.csv");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(org.springframework.http.MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(new org.springframework.core.io.InputStreamResource(in));
    }

    @GetMapping("/reports/products/export")
    public ResponseEntity<org.springframework.core.io.InputStreamResource> exportProductsExcel() {
        java.io.ByteArrayInputStream in = excelExportService.exportProductsCsv();
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=bao_cao_san_pham.csv");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(org.springframework.http.MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(new org.springframework.core.io.InputStreamResource(in));
    }


    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
            .map(this::toUserAdminView)
            .toList();

        return ResponseEntity.ok(ApiResponse.success(users));
        }

        @GetMapping("/users/search")
        public ResponseEntity<ApiResponse<List<Map<String, Object>>>> searchUsers(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String status) {
        String usernameKey = normalize(username);
        String emailKey = normalize(email);
        String statusKey = normalize(status);

        List<Map<String, Object>> users = userRepository.findAll().stream()
            .filter(user -> usernameKey.isBlank() || containsIgnoreCase(user.getUsername(), usernameKey))
            .filter(user -> emailKey.isBlank() || containsIgnoreCase(user.getEmail(), emailKey))
            .filter(user -> statusKey.isBlank() || statusMatches(user, statusKey))
            .map(this::toUserAdminView)
            .toList();

        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PutMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateUser(
            @PathVariable UUID userId,
            @RequestBody Map<String, String> request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (request.get("username") != null) {
            user.setUsername(request.get("username").trim());
        }
        if (request.get("email") != null) {
            String email = request.get("email").trim().toLowerCase(Locale.ROOT);
            // Validate email format
            if (!isValidEmail(email)) {
                throw new IllegalArgumentException("Email không hợp lệ. Vui lòng nhập đúng định dạng email.");
            }
            user.setEmail(email);
        }
        if (request.get("phone") != null) {
            user.setPhone(request.get("phone").trim());
        }
        if (request.get("status") != null) {
            user.setIsActive(!"LOCKED".equalsIgnoreCase(request.get("status").trim()));
        }
        if (request.get("role") != null) {
            String roleName = request.get("role").trim().toLowerCase(Locale.ROOT);
                Role role = roleRepository.findByNameIgnoreCase(roleName)
                    .orElseThrow(() -> new IllegalArgumentException("Role must be one of: admin, staff, customer"));
            user.setRole(role);
        }

        User updated = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("User updated", toUserAdminView(updated)));
    }

    /**
     * Basic email format validation without Jakarta Validation dependency.
     */
    private boolean isValidEmail(String email) {
        if (email == null || email.isBlank()) return false;
        // Basic pattern: local@domain.tld
        return email.matches("^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$");
    }

    @PatchMapping("/users/{userId}/lock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> lockUser(@PathVariable UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setIsActive(false);
        User updated = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("User locked", toUserAdminView(updated)));
    }

    @PatchMapping("/users/{userId}/unlock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> unlockUser(@PathVariable UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setIsActive(true);
        User updated = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("User unlocked", toUserAdminView(updated)));
    }

    // Backward compatible endpoints
    @PostMapping("/users/{userId}/lock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> lockUserCompat(@PathVariable UUID userId) {
        return lockUser(userId);
    }

    @PostMapping("/users/{userId}/unlock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> unlockUserCompat(@PathVariable UUID userId) {
        return unlockUser(userId);
    }

    @GetMapping("/system/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemOverview() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalUsers", userRepository.count());
        data.put("totalProducts", productRepository.count());
        data.put("totalCategories", categoryRepository.count());
        data.put("totalOrders", orderRepository.count());
        data.put("totalPayments", paymentRepository.count());
        data.put("timestamp", OffsetDateTime.now().toString());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/system/products")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> monitorProducts() {
        List<Map<String, Object>> rows = productRepository.findAll().stream()
                .map(product -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("product_id", product.getId());
                    row.put("product_name", product.getName());
                    row.put("active", product.getIsActive());
                    row.put("created_at", product.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/system/categories")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> monitorCategories() {
        List<Map<String, Object>> rows = categoryRepository.findAll().stream()
                .map(category -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("category_id", category.getId());
                    row.put("category_name", category.getName());
                    row.put("active", category.getIsActive());
                    row.put("created_at", category.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/system/orders")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> monitorOrders() {
        List<Map<String, Object>> rows = orderRepository.findAll().stream()
                .sorted(Comparator.comparing(Order::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .limit(200)
                .map(order -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("order_id", order.getId());
                    row.put("user_id", order.getUser() != null ? order.getUser().getId() : null);
                    row.put("status", order.getStatus());
                    row.put("total_amount", order.getTotal());
                    row.put("order_date", order.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/system/payments")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> monitorPayments() {
        List<Map<String, Object>> rows = paymentRepository.findAll().stream()
                .sorted(Comparator.comparing(Payment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .limit(200)
                .map(payment -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("payment_id", payment.getId());
                    row.put("order_id", payment.getOrder() != null ? payment.getOrder().getId() : null);
                    row.put("payment_method", payment.getMethod());
                    row.put("amount", payment.getAmount());
                    row.put("status", payment.getStatus());
                    row.put("transaction_id", payment.getTransactionRef());
                    row.put("created_at", payment.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/system/order-transactions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> monitorOrderTransactions() {
        List<Order> orders = orderRepository.findAll();
        Map<String, Long> byStatus = orders.stream()
                .collect(Collectors.groupingBy(
                        order -> order.getStatus() == null ? "unknown" : order.getStatus().toLowerCase(Locale.ROOT),
                        Collectors.counting()
                ));

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("statusSummary", byStatus);
        data.put("totalOrders", orders.size());
        data.put("timestamp", OffsetDateTime.now().toString());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/reports/sales")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalesReport(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to) {
        OffsetDateTime fromTime = parseDateStart(from);
        OffsetDateTime toTime = parseDateEnd(to);

        List<Order> filteredOrders = orderRepository.findAll().stream()
                .filter(order -> withinRange(order.getCreatedAt(), fromTime, toTime))
                .toList();

        BigDecimal totalRevenue = filteredOrders.stream()
                .map(order -> order.getTotal() == null ? BigDecimal.ZERO : order.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<OrderItem> allItems = orderItemRepository.findAll().stream()
                .filter(item -> item.getOrder() != null)
                .filter(item -> withinRange(item.getOrder().getCreatedAt(), fromTime, toTime))
                .toList();

        Map<String, Integer> bestSelling = allItems.stream()
                .collect(Collectors.groupingBy(
                        item -> item.getVariant() != null && item.getVariant().getProduct() != null
                                ? item.getVariant().getProduct().getName()
                                : "Unknown product",
                        Collectors.summingInt(item -> item.getQuantity() == null ? 0 : item.getQuantity())
                ));

        List<Map<String, Object>> topProducts = bestSelling.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()))
                .limit(5)
                .map(entry -> Map.<String, Object>of("productName", entry.getKey(), "quantitySold", entry.getValue()))
                .toList();

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("from", from);
        report.put("to", to);
        report.put("totalOrders", filteredOrders.size());
        report.put("totalRevenue", totalRevenue);
        report.put("bestSellingProducts", topProducts);

        return ResponseEntity.ok(ApiResponse.success(report));
    }

    @GetMapping("/analytics/revenue")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> revenueStatistics(
            @RequestParam(name = "start_date", required = false) String startDate,
            @RequestParam(name = "end_date", required = false) String endDate,
            @RequestParam(name = "group_by", defaultValue = "day") String groupBy) {
        OffsetDateTime fromTime = parseDateStart(startDate);
        OffsetDateTime toTime = parseDateEnd(endDate);

        Map<String, BigDecimal> grouped = new LinkedHashMap<>();
        Set<UUID> countedOrderIds = new java.util.HashSet<>();

        for (Order order : orderRepository.findAll()) {
            if (order.getCreatedAt() == null || !withinRange(order.getCreatedAt(), fromTime, toTime)) {
                continue;
            }
            if (isRevenueStatus(order.getStatus())) {
                String bucket = groupDate(order.getCreatedAt(), groupBy);
                BigDecimal amount = order.getTotal() == null ? BigDecimal.ZERO : order.getTotal();
                grouped.put(bucket, grouped.getOrDefault(bucket, BigDecimal.ZERO).add(amount));
                if (order.getId() != null) {
                    countedOrderIds.add(order.getId());
                }
            }
        }

        for (Payment payment : paymentRepository.findAll()) {
            OffsetDateTime paymentTime = payment.getPayTime() != null ? payment.getPayTime() : payment.getCreatedAt();
            if (paymentTime == null || !withinRange(paymentTime, fromTime, toTime)) {
                continue;
            }
            if (!isRevenuePaymentStatus(payment.getStatus())) {
                continue;
            }
            if (payment.getOrder() != null && countedOrderIds.contains(payment.getOrder().getId())) {
                continue;
            }
            String bucket = groupDate(paymentTime, groupBy);
            BigDecimal amount = payment.getAmount() == null ? BigDecimal.ZERO : payment.getAmount();
            grouped.put(bucket, grouped.getOrDefault(bucket, BigDecimal.ZERO).add(amount));
        }

        List<Map<String, Object>> rows = grouped.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("period", entry.getKey());
                    row.put("revenue", entry.getValue());
                    return row;
                })
                .toList();

        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/analytics/top-products")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> topProducts() {
        List<Map<String, Object>> rows = aggregateProductSales().stream()
                .sorted((a, b) -> Integer.compare((Integer) b.get("total_sold"), (Integer) a.get("total_sold")))
                .limit(10)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/analytics/product-sales")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> productSales() {
        List<Map<String, Object>> rows = aggregateProductSales().stream()
                .map(item -> {
                    Map<String, Object> row = new LinkedHashMap<>(item);
                    row.put("total_quantity_sold", item.get("total_sold"));
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    /** GET /admin/analytics/summary — tổng hợp KPIs cho dashboard analytics */
    @GetMapping("/analytics/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyticsSummary(
            @RequestParam(name = "period", defaultValue = "30") int periodDays,
            @RequestParam(name = "start_date", required = false) String startDate,
            @RequestParam(name = "end_date", required = false) String endDate) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate from;
        LocalDate to;
        OffsetDateTime fromTime;
        OffsetDateTime toTime;

        if (startDate != null && !startDate.isBlank() && endDate != null && !endDate.isBlank()) {
            fromTime = parseDateStart(startDate);
            toTime = parseDateEnd(endDate);
            from = fromTime.toLocalDate();
            to = toTime.toLocalDate();
            periodDays = (int) java.time.temporal.ChronoUnit.DAYS.between(from, to);
            if (periodDays <= 0) periodDays = 1;
        } else {
            from = today.minusDays(periodDays);
            to = today;
            fromTime = from.atStartOfDay().atOffset(ZoneOffset.UTC);
            toTime = today.plusDays(1).atStartOfDay().atOffset(ZoneOffset.UTC).minusNanos(1);
        }

        // Revenue: only count PAID/DELIVERED/COMPLETED orders
        List<Order> periodOrders = orderRepository.findAll().stream()
                .filter(o -> withinRange(o.getCreatedAt(), fromTime, toTime))
                .toList();
        List<Order> completedOrders = periodOrders.stream()
                .filter(o -> isRevenueStatus(o.getStatus()))
                .toList();

        BigDecimal periodRevenue = completedOrders.stream()
                .map(o -> o.getTotal() == null ? BigDecimal.ZERO : o.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRevenue = orderRepository.findAll().stream()
                .filter(o -> isRevenueStatus(o.getStatus()))
                .map(o -> o.getTotal() == null ? BigDecimal.ZERO : o.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalOrders = (int) orderRepository.count();
        int totalProducts = (int) productRepository.count();
        int totalUsers = (int) userRepository.count();
        int totalCategories = (int) categoryRepository.count();

        // Growth: compare first half vs second half of period
        LocalDate mid = from.plusDays(periodDays / 2L);
        OffsetDateTime midTime = mid.atStartOfDay().atOffset(ZoneOffset.UTC);
        BigDecimal firstHalfRevenue = completedOrders.stream()
                .filter(o -> o.getCreatedAt() != null && !o.getCreatedAt().isAfter(midTime))
                .map(o -> o.getTotal() == null ? BigDecimal.ZERO : o.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal secondHalfRevenue = completedOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(midTime))
                .map(o -> o.getTotal() == null ? BigDecimal.ZERO : o.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        double revenueGrowth = firstHalfRevenue.compareTo(BigDecimal.ZERO) > 0
                ? secondHalfRevenue.subtract(firstHalfRevenue).divide(firstHalfRevenue, 4, java.math.RoundingMode.HALF_UP).doubleValue() * 100
                : 0.0;

        // Order status breakdown for period
        Map<String, Long> orderStatusBreakdown = periodOrders.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getStatus() != null ? o.getStatus() : "UNKNOWN",
                        Collectors.counting()
                ));

        // Completed vs cancelled
        long completedCount = completedOrders.size();
        long cancelledCount = periodOrders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getStatus()))
                .count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("period_days", periodDays);
        summary.put("from_date", from.toString());
        summary.put("to_date", to.toString());
        summary.put("total_revenue", periodRevenue);
        summary.put("total_revenue_formatted", VmFormatUtils.formatVndSymbol(periodRevenue));
        summary.put("all_time_revenue", totalRevenue);
        summary.put("all_time_revenue_formatted", VmFormatUtils.formatVndSymbol(totalRevenue));
        summary.put("period_orders", periodOrders.size());
        summary.put("completed_orders", completedCount);
        summary.put("cancelled_orders", cancelledCount);
        summary.put("pending_orders", orderStatusBreakdown.getOrDefault("PENDING", 0L)
                + orderStatusBreakdown.getOrDefault("PENDING_PAYMENT", 0L));
        summary.put("avg_order_value", completedCount > 0
                ? periodRevenue.divide(BigDecimal.valueOf(completedCount), 0, java.math.RoundingMode.HALF_UP)
                : BigDecimal.ZERO);
        summary.put("revenue_growth_percent", Math.round(revenueGrowth * 10) / 10.0);
        summary.put("total_products", totalProducts);
        summary.put("total_users", totalUsers);
        summary.put("total_categories", totalCategories);
        summary.put("order_status_breakdown", orderStatusBreakdown);

        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    /** GET /admin/analytics/top-reviews — các đánh giá/rating nổi bật */
    @GetMapping("/analytics/top-reviews")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> topReviews(
            @RequestParam(name = "limit", defaultValue = "10") int limit) {
        List<CommentResponse> all = communityService.getLatestCommentsForModeration(false,
                PageRequest.of(0, Math.min(limit * 3, 100))).getContent();

        List<Map<String, Object>> top = all.stream()
                .filter(r -> r.getRating() != null && r.getRating() >= 4) // only actual ratings (not comments)
                .sorted((a, b) -> {
                    int ratingCompare = Integer.compare(
                            b.getRating() != null ? b.getRating() : 0,
                            a.getRating() != null ? a.getRating() : 0);
                    if (ratingCompare != 0) return ratingCompare;
                    return java.time.LocalDateTime.parse(b.getCreateDate().substring(0, 19))
                            .compareTo(java.time.LocalDateTime.parse(a.getCreateDate().substring(0, 19)));
                })
                .limit(limit)
                .map(r -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", r.getId());
                    row.put("product_id", r.getProductId());
                    row.put("product_name", r.getProductName());
                    row.put("user_name", r.getUserName());
                    row.put("rating", r.getRating());
                    row.put("content", r.getContent());
                    row.put("staff_reply", r.getStaffReply());
                    row.put("created_at", r.getCreateDate());
                    return row;
                })
                .toList();

        return ResponseEntity.ok(ApiResponse.success(top));
    }

    @GetMapping("/analytics/daily")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dailyStatistics() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        List<Order> todayOrders = orderRepository.findAll().stream()
                .filter(order -> order.getCreatedAt() != null && order.getCreatedAt().toLocalDate().isEqual(today))
                .toList();

        BigDecimal totalRevenue = todayOrders.stream()
                .filter(order -> isRevenueStatus(order.getStatus()))
                .map(order -> order.getTotal() == null ? BigDecimal.ZERO : order.getTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int productsSold = orderItemRepository.findAll().stream()
                .filter(item -> item.getOrder() != null && item.getOrder().getCreatedAt() != null)
                .filter(item -> item.getOrder().getCreatedAt().toLocalDate().isEqual(today))
                .mapToInt(item -> item.getQuantity() == null ? 0 : item.getQuantity())
                .sum();

        long newUsers = userRepository.findAll().stream()
                .filter(user -> user.getCreatedAt() != null && user.getCreatedAt().toLocalDate().isEqual(today))
                .count();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("total_orders", todayOrders.size());
        response.put("total_revenue", totalRevenue);
        response.put("products_sold", productsSold);
        response.put("new_users", newUsers);

        // Order status breakdown
        Map<String, Long> statusBreakdown = todayOrders.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        o -> o.getStatus() != null ? o.getStatus() : "UNKNOWN",
                        java.util.stream.Collectors.counting()
                ));
        response.put("order_status", statusBreakdown);

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/recommendations/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRecommendationOverview() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("productViewEvents", productViewRepository.count());
        data.put("orderTransactions", orderRepository.count());
        data.put("timestamp", OffsetDateTime.now().toString());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/recommendation/transactions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> recommendationTransactions() {
        List<Map<String, Object>> rows = orderItemRepository.findAll().stream()
                .filter(item -> item.getOrder() != null)
                .map(item -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("order_id", item.getOrder().getId());
                    row.put("user_id", item.getOrder().getUser() != null ? item.getOrder().getUser().getId() : null);
                    row.put("product_id", item.getVariant() != null && item.getVariant().getProduct() != null
                            ? item.getVariant().getProduct().getId() : null);
                    row.put("product_name", item.getVariant() != null && item.getVariant().getProduct() != null
                            ? item.getVariant().getProduct().getName() : "Unknown product");
                    row.put("quantity", item.getQuantity());
                    row.put("order_status", item.getOrder().getStatus());
                    row.put("order_date", item.getOrder().getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @GetMapping("/recommendation/product-views")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> recommendationProductViews() {
        List<Map<String, Object>> rows = productViewRepository.findAll().stream()
                .map(this::toProductViewRow)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(rows));
    }

    @PostMapping({"/recommendation/retrain", "/recommendations/retrain"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> triggerRecommendationRetrain(
            @RequestParam(name = "min_support", required = false) Integer minSupport,
            @RequestParam(name = "min_confidence", required = false) Double minConfidence,
            @RequestParam(name = "min_co_views", required = false) Integer minCoViews) {
        int generated = recommendationMiningCoordinator.runMining(minSupport, minConfidence, minCoViews);
        Map<String, Object> data = new LinkedHashMap<>();
        Map<String, Object> appliedConfig = new LinkedHashMap<>();
        appliedConfig.put("minSupport", minSupport);
        appliedConfig.put("minConfidence", minConfidence);
        appliedConfig.put("minCoViews", minCoViews);
        data.put("status", "completed");
        data.put("generatedRecommendations", generated);
        data.put("appliedConfig", appliedConfig);
        data.put("message", "Retraining completed successfully.");
        data.put("requestedAt", OffsetDateTime.now().toString());
        return ResponseEntity.ok(ApiResponse.success("Retraining completed", data));
    }

    @PostMapping("/products/cleanup-unsold")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cleanupUnsoldProducts(
            @RequestParam(name = "execute", defaultValue = "false") boolean execute,
            @RequestParam(name = "without_image_only", defaultValue = "true") boolean withoutImageOnly,
            @RequestParam(name = "limit", defaultValue = "500") int limit) {
        Map<String, Object> result = productCleanupService.cleanupUnsoldProducts(execute, withoutImageOnly, limit);
        String message = execute
                ? "Unsold products cleanup completed"
                : "Unsold products cleanup preview";
        return ResponseEntity.ok(ApiResponse.success(message, result));
    }

    private Map<String, Object> toUserAdminView(User user) {
        Map<String, Object> userMap = new LinkedHashMap<>();
        userMap.put("user_id", user.getId());
        userMap.put("username", user.getUsername());
        userMap.put("email", user.getEmail());
        userMap.put("phone", user.getPhone());
        userMap.put("role_id", user.getRole() != null ? user.getRole().getId() : null);
        userMap.put("role", user.getRole() != null ? user.getRole().getName() : null);
        userMap.put("status", Boolean.TRUE.equals(user.getIsActive()) ? "ACTIVE" : "LOCKED");
        userMap.put("created_at", user.getCreatedAt());
        return userMap;
    }

    private boolean statusMatches(User user, String statusKeyword) {
        String currentStatus = Boolean.TRUE.equals(user.getIsActive()) ? "active" : "locked";
        return currentStatus.contains(statusKeyword.toLowerCase(Locale.ROOT));
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private boolean isRevenueStatus(String status) {
        if (status == null) {
            return false;
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        return "PAID".equals(normalized) || "CONFIRMED".equals(normalized)
                || "PROCESSING".equals(normalized) || "SHIPPED".equals(normalized)
                || "DELIVERED".equals(normalized) || "COMPLETED".equals(normalized);
    }

    private boolean isRevenuePaymentStatus(String status) {
        if (status == null) {
            return false;
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        return "SUCCESS".equals(normalized) || "PAID".equals(normalized) || "COMPLETED".equals(normalized);
    }

    private String groupDate(OffsetDateTime dateTime, String groupBy) {
        String mode = normalize(groupBy);
        if ("month".equals(mode)) {
            return dateTime.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        }
        if ("year".equals(mode)) {
            return dateTime.format(DateTimeFormatter.ofPattern("yyyy"));
        }
        return dateTime.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
    }

    private List<Map<String, Object>> aggregateProductSales() {
        Map<UUID, Map<String, Object>> aggregate = new LinkedHashMap<>();
        for (OrderItem item : orderItemRepository.findAll()) {
            if (item.getVariant() == null || item.getVariant().getProduct() == null) {
                continue;
            }
            UUID productId = item.getVariant().getProduct().getId();
            Map<String, Object> row = aggregate.computeIfAbsent(productId, ignored -> {
                Map<String, Object> created = new LinkedHashMap<>();
                created.put("product_id", productId);
                created.put("product_name", item.getVariant().getProduct().getName());
                created.put("total_sold", 0);
                return created;
            });
            int sold = (Integer) row.get("total_sold");
            row.put("total_sold", sold + (item.getQuantity() == null ? 0 : item.getQuantity()));
        }

        return aggregate.values().stream()
                .sorted((a, b) -> Integer.compare((Integer) b.get("total_sold"), (Integer) a.get("total_sold")))
                .toList();
    }

    private Map<String, Object> toProductViewRow(ProductView productView) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("user_id", productView.getUser() != null ? productView.getUser().getId() : null);
        row.put("product_id", productView.getProduct() != null ? productView.getProduct().getId() : null);
        row.put("product_name", productView.getProduct() != null ? productView.getProduct().getName() : null);
        row.put("view_time", productView.getViewedAt());
        return row;
    }

    private boolean containsIgnoreCase(String source, String keyword) {
        return source != null && source.toLowerCase(Locale.ROOT).contains(keyword);
    }

    private boolean withinRange(OffsetDateTime value, OffsetDateTime from, OffsetDateTime to) {
        if (value == null) {
            return false;
        }
        if (from != null && value.isBefore(from)) {
            return false;
        }
        if (to != null && value.isAfter(to)) {
            return false;
        }
        return true;
    }

    private OffsetDateTime parseDateStart(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            String trimmed = value.trim();
            if (trimmed.contains("T")) {
                return OffsetDateTime.parse(trimmed);
            }
            LocalDate localDate = LocalDate.parse(trimmed);
            return localDate.atStartOfDay().atOffset(ZoneOffset.UTC);
        } catch (Exception e) {
            log.warn("Failed to parse start date: {}", value, e);
            return null;
        }
    }

    private OffsetDateTime parseDateEnd(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            String trimmed = value.trim();
            if (trimmed.contains("T")) {
                return OffsetDateTime.parse(trimmed);
            }
            LocalDate localDate = LocalDate.parse(trimmed);
            return localDate.plusDays(1).atStartOfDay().minusNanos(1).atOffset(ZoneOffset.UTC);
        } catch (Exception e) {
            log.warn("Failed to parse end date: {}", value, e);
            return null;
        }
    }
}
