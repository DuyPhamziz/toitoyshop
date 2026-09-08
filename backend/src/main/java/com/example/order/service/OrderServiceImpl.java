package com.example.order.service;

import com.example.cart.entity.Cart;
import com.example.common.util.VmFormatUtils;
import com.example.cart.entity.CartItem;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.exception.BusinessException;
import com.example.order.dto.CheckoutRequest;
import com.example.order.dto.CreateOrderItemRequest;
import com.example.order.dto.CreateOrderRequest;
import com.example.order.dto.OrderItemResponse;
import com.example.order.dto.OrderResponse;
import com.example.order.entity.Order;
import com.example.order.entity.OrderItem;
import com.example.order.entity.OrderItemId;
import com.example.order.entity.Payment;
import com.example.order.entity.PaymentMethod;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentRepository;
import com.example.order.repository.PaymentMethodRepository;
import com.example.exception.ResourceNotFoundException;
import com.example.inventory.service.InventoryStockService;
import com.example.notification.entity.Notification;
import com.example.notification.repository.NotificationRepository;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.dto.ProductResponse;
import com.example.product.repository.ProductCostRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.service.ProductService;
import com.example.promotion.service.PromotionService;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import com.example.security.AccessControlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.example.wallet.service.WalletService;
import com.example.email.service.EmailService;
import com.example.common.util.VmFormatUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.auth.repository.UserRepository;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

/**
 * Service implementation for Order management
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements OrderService {

    private static final String STATUS_PENDING = "PENDING";
    private static final String STATUS_PENDING_PAYMENT = "PENDING_PAYMENT";
    private static final String STATUS_PAID = "PAID";
    private static final String STATUS_CONFIRMED = "CONFIRMED";
    private static final String STATUS_PROCESSING = "PROCESSING";
    private static final String STATUS_SHIPPED = "SHIPPED";
    private static final String STATUS_DELIVERED = "DELIVERED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String STATUS_RETURN_REQUESTED = "RETURN_REQUESTED";
    private static final String STATUS_RETURN_APPROVED = "RETURN_APPROVED";
    private static final String STATUS_RETURN_REJECTED = "RETURN_REJECTED";
    private static final String STATUS_REFUNDED = "REFUNDED";

    private static final Set<String> ALL_STATUSES = Set.of(
            STATUS_PENDING, STATUS_PENDING_PAYMENT, STATUS_PAID,
            STATUS_CONFIRMED, STATUS_PROCESSING,
            STATUS_SHIPPED, STATUS_DELIVERED,
            STATUS_CANCELLED, STATUS_COMPLETED,
            STATUS_RETURN_REQUESTED, STATUS_RETURN_APPROVED,
            STATUS_RETURN_REJECTED, STATUS_REFUNDED
    );

    /** Immutable statuses — once reached, order can no longer be modified or deleted. */
    private static final Set<String> IMMUTABLE_STATUSES = Set.of(
            STATUS_COMPLETED, STATUS_CANCELLED, STATUS_REFUNDED
    );

    /**
     * Allowed status transitions.
     * Key = current status, Value = set of statuses it can transition TO.
     * 
     * Linh hoạt hơn: cho phép jump multiple steps (vd: PENDING có thể → PROCESSING trực tiếp)
     * Return flow: DELIVERED/COMPLETED → RETURN_REQUESTED → RETURN_APPROVED/RETURN_REJECTED → REFUNDED
     */
    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.ofEntries(
            Map.entry(STATUS_PENDING,           Set.of(STATUS_CONFIRMED, STATUS_PROCESSING, STATUS_SHIPPED, STATUS_CANCELLED)),
            Map.entry(STATUS_PENDING_PAYMENT,   Set.of(STATUS_PAID, STATUS_CONFIRMED, STATUS_PROCESSING, STATUS_SHIPPED, STATUS_CANCELLED)),
            Map.entry(STATUS_PAID,              Set.of(STATUS_CONFIRMED, STATUS_PROCESSING, STATUS_SHIPPED, STATUS_CANCELLED)),
            Map.entry(STATUS_CONFIRMED,         Set.of(STATUS_PROCESSING, STATUS_SHIPPED, STATUS_CANCELLED)),
            Map.entry(STATUS_PROCESSING,        Set.of(STATUS_SHIPPED, STATUS_DELIVERED, STATUS_CANCELLED)),
            Map.entry(STATUS_SHIPPED,           Set.of(STATUS_DELIVERED, STATUS_COMPLETED, STATUS_CANCELLED)),
            Map.entry(STATUS_DELIVERED,         Set.of(STATUS_COMPLETED, STATUS_RETURN_REQUESTED)),
            Map.entry(STATUS_COMPLETED,         Set.of(STATUS_RETURN_REQUESTED)),
            Map.entry(STATUS_RETURN_REQUESTED,  Set.of(STATUS_RETURN_APPROVED, STATUS_RETURN_REJECTED)),
            Map.entry(STATUS_RETURN_APPROVED,   Set.of(STATUS_REFUNDED)),
            Map.entry(STATUS_RETURN_REJECTED,   Set.of()),
            Map.entry(STATUS_CANCELLED,         Set.of()),
            Map.entry(STATUS_REFUNDED,          Set.of())
    );
    
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductCostRepository productCostRepository;
    private final ProductService productService;
    private final PaymentRepository paymentRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final AccessControlService accessControlService;
    private final InventoryStockService inventoryStockService;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final PromotionService promotionService;
    private final RecommendationMiningCoordinator recommendationMiningCoordinator;
    private final NotificationRepository notificationRepository;
    private final WalletService walletService;
    private final EmailService emailService;
    
    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse createOrder(String userId, CreateOrderRequest request) {
        if (!accessControlService.isCurrentUser(userId)) {
            throw new AccessDeniedException("Customers can only create orders for themselves");
        }

        List<ResolvedOrderItem> resolvedItems = new ArrayList<>();
        for (CreateOrderItemRequest itemRequest : request.getItems()) {
            ProductVariant variant = resolveVariant(itemRequest);
            inventoryStockService.reserveStock(variant.getId(), itemRequest.getQuantity());
            resolvedItems.add(new ResolvedOrderItem(itemRequest, variant));
        }

        PaymentMethod paymentMethod = resolvePaymentMethod(request.getPaymentMethod());

        // DATA INTEGRITY GUARD: Validate order total matches sum of items
        java.math.BigDecimal serverTotal = java.math.BigDecimal.ZERO;
        for (CreateOrderItemRequest item : request.getItems()) {
            if (item.getPricePerUnit() != null && item.getQuantity() != null) {
                serverTotal = serverTotal.add(
                        item.getPricePerUnit().multiply(java.math.BigDecimal.valueOf(item.getQuantity())));
            }
        }
        java.math.BigDecimal shippingFee = request.getShippingFee() != null
                ? request.getShippingFee() : java.math.BigDecimal.ZERO;
        serverTotal = serverTotal.add(shippingFee);

        java.math.BigDecimal requestedTotal = request.getTotalAmount() != null
                ? request.getTotalAmount() : java.math.BigDecimal.ZERO;
        java.math.BigDecimal diff = serverTotal.subtract(requestedTotal).abs();
        if (diff.compareTo(java.math.BigDecimal.valueOf(0.01)) > 0) {
            log.warn("createOrder total mismatch for user {}: frontend sent {} but server calculated {} (diff={})",
                    userId, requestedTotal, serverTotal, diff);
            throw new BusinessException("ORDER_TOTAL_MISMATCH",
                    "Order total does not match the calculated amount. Please refresh and try again.");
        }

        Order order = Order.builder()
                .user(userRepository.findById(UUID.fromString(userId))
                        .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)))
                .paymentMethod(paymentMethod)
            .total(serverTotal)
            .shippingFee(shippingFee)
            .shippingAddress(request.getShippingAddress())
            .shippingPhone(request.getShippingPhone())
                .notes(request.getNotes())
                .status(STATUS_PENDING)
                .createdAt(OffsetDateTime.now())
                .build();
        
        Order saved = orderRepository.save(order);
        
        for (ResolvedOrderItem resolvedItem : resolvedItems) {
            CreateOrderItemRequest itemRequest = resolvedItem.request();
            ProductVariant variant = resolvedItem.variant();
            java.math.BigDecimal unitPrice = resolveUnitPrice(variant);
            OrderItem item = OrderItem.builder()
                    .id(new OrderItemId(saved.getId(), variant.getId()))
                    .order(saved)
                    .variant(variant)
                    .productName(itemRequest.getProductName())
                    .price(unitPrice)
                    .quantity(itemRequest.getQuantity())
                    .build();
            orderItemRepository.save(item);
        }

        paymentRepository.save(Payment.builder()
                .order(saved)
                .method(paymentMethod.getName())
            .status(STATUS_PENDING)
                .payTime(OffsetDateTime.now())
                .build());

        for (ResolvedOrderItem resolvedItem : resolvedItems) {
            inventoryStockService.commitReservedStock(resolvedItem.variant().getId(), resolvedItem.request().getQuantity());
        }

        triggerRecommendationRefresh("createOrder:" + saved.getId());
        
        return mapToResponse(saved);
    }

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse checkout(CheckoutRequest request) {
        UUID userId = UUID.fromString(request.getUserId());
        if (!accessControlService.isCurrentUser(userId)) {
            throw new AccessDeniedException("Customers can only checkout for themselves");
        }

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException("EMPTY_CART", "Cart is empty"));
        List<CartItem> cartItems = cartItemRepository.findDetailedByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new BusinessException("EMPTY_CART", "Cart is empty");
        }

        for (CartItem item : cartItems) {
            ProductVariant variant = item.getVariant();
            if (variant == null || variant.getProduct() == null ||
                    variant.getIsActive() == null || !variant.getIsActive() ||
                    variant.getProduct().getIsActive() == null || !variant.getProduct().getIsActive()) {
                throw new BusinessException("INVALID_VARIANT", "One or more cart items are no longer available");
            }
            try {
                inventoryStockService.ensureInStock(variant.getId(), item.getQuantity());
            } catch (IllegalStateException ex) {
                throw new BusinessException("OUT_OF_STOCK", "Not enough inventory to complete checkout");
            }
        }

        PaymentMethod paymentMethod = resolveCheckoutPaymentMethod(request);

        boolean isVnPay = paymentMethod.getName() != null
                && paymentMethod.getName().toUpperCase().contains("VNPAY");

        java.math.BigDecimal subtotal = cartItems.stream()
                .map(item -> {
                    ProductVariant variant = item.getVariant();
                    Product product = variant.getProduct();
                    java.math.BigDecimal price =
                            resolveUnitPrice(variant);
                    return price.multiply(java.math.BigDecimal.valueOf(item.getQuantity()));
                })
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        // --- Voucher validation and discount calculation ---
        String voucherCode = request.getVoucherCode();
        java.math.BigDecimal discountAmount = java.math.BigDecimal.ZERO;
        java.math.BigDecimal shippingFee = java.math.BigDecimal.ZERO;

        if (voucherCode != null && !voucherCode.isBlank()) {
            try {
                var voucherResult = promotionService.validateVoucher(
                        com.example.promotion.dto.VoucherValidationRequest.builder()
                                .code(voucherCode)
                                .subtotal(subtotal.doubleValue())
                                .build(),
                        userId.toString()
                );
                if (Boolean.TRUE.equals(voucherResult.get("valid"))) {
                    // FREESHIP: discountAmount is the shipping fee value (25K); only waive shipping
                    // PERCENT/FIXED_AMOUNT: discountAmount reduces the subtotal
                    if ("FREESHIP".equals(voucherResult.get("type"))) {
                        shippingFee = java.math.BigDecimal.ZERO;
                        discountAmount = java.math.BigDecimal.ZERO; // do NOT subtract from subtotal
                    } else {
                        discountAmount = java.math.BigDecimal.valueOf(
                                ((Number) voucherResult.get("discountAmount")).doubleValue()
                        );
                    }
                }
            } catch (BusinessException ex) {
                // Re-throw with the same code so frontend can display the message
                throw ex;
            } catch (Exception ex) {
                log.warn("Voucher validation failed unexpectedly for code '{}': {}", voucherCode, ex.getMessage());
            }
        }

        // Apply default shipping fee: free when subtotal > 500K, else 25K
        if (shippingFee.compareTo(java.math.BigDecimal.ZERO) == 0) {
            // shippingFee is only ZERO when no FREESHIP voucher was applied
            // Match frontend: free shipping for orders > 500K, else 25K
            java.math.BigDecimal FREE_SHIPPING_THRESHOLD = java.math.BigDecimal.valueOf(500_000);
            if (subtotal.compareTo(FREE_SHIPPING_THRESHOLD) <= 0) {
                shippingFee = java.math.BigDecimal.valueOf(25_000);
            }
        }

        java.math.BigDecimal total = subtotal.add(shippingFee).subtract(discountAmount);
        if (total.compareTo(java.math.BigDecimal.ZERO) < 0) {
            total = java.math.BigDecimal.ZERO;
        }

        // DATA INTEGRITY GUARD: Validate order total matches sum of items
        // The frontend sends a total — we MUST verify it matches our server-side calculation.
        // Tolerance of 0.01 VND accounts for rounding in floating-point arithmetic.
        java.math.BigDecimal requestedTotal = request.getTotalAmount() != null
                ? request.getTotalAmount()
                : java.math.BigDecimal.ZERO;
        java.math.BigDecimal diff = total.subtract(requestedTotal).abs();
        if (diff.compareTo(java.math.BigDecimal.valueOf(0.01)) > 0) {
            log.warn("Order total mismatch for user {}: frontend sent {} but server calculated {} (diff={})",
                    userId, requestedTotal, total, diff);
            throw new BusinessException("ORDER_TOTAL_MISMATCH",
                    "Order total does not match the calculated amount. Please refresh and try again.");
        }

        Order order = Order.builder()
                .user(userRepository.findById(userId)
                        .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString())))
                .paymentMethod(paymentMethod)
                .total(total)
                .shippingFee(shippingFee)
                .discountAmount(discountAmount)
                .voucherCode(voucherCode)
                .shippingAddress(request.getShippingAddress())
                .shippingPhone(request.getShippingPhone())
                .shippingName(request.getShippingName())
                .status(isVnPay ? STATUS_PENDING_PAYMENT : STATUS_PENDING)
                .createdAt(OffsetDateTime.now())
                .build();

        Order savedOrder = orderRepository.save(order);

        for (CartItem cartItem : cartItems) {
            ProductVariant variant = cartItem.getVariant();
            java.math.BigDecimal price = resolveUnitPrice(variant);

            OrderItem orderItem = OrderItem.builder()
                    .id(new OrderItemId(savedOrder.getId(), variant.getId()))
                    .order(savedOrder)
                    .variant(variant)
                    .price(price)
                    .quantity(cartItem.getQuantity())
                    .build();
            orderItemRepository.save(orderItem);
        }

        paymentRepository.save(Payment.builder()
                .order(savedOrder)
                .method(paymentMethod.getName())
                .status(STATUS_PENDING)
                .payTime(OffsetDateTime.now())
                .build());

        if (isVnPay) {
            // Reserve stock only — do NOT decrease; inventory will be committed after successful payment
            for (CartItem cartItem : cartItems) {
                inventoryStockService.reserveStock(cartItem.getVariant().getId(), cartItem.getQuantity());
            }
            // Do NOT clear cart — it will be cleared after successful payment callback
        } else {
            for (CartItem cartItem : cartItems) {
                try {
                    inventoryStockService.decreaseStock(cartItem.getVariant().getId(), cartItem.getQuantity());
                } catch (IllegalStateException ex) {
                    throw new BusinessException("OUT_OF_STOCK", "Not enough inventory to complete checkout");
                }
            }
            cartItemRepository.deleteByCartId(cart.getId());
        }

        // Increment voucher usage count after successful order
        if (voucherCode != null && !voucherCode.isBlank() && discountAmount.compareTo(java.math.BigDecimal.ZERO) > 0) {
            promotionService.incrementUsage(voucherCode);
        }

        triggerRecommendationRefresh("checkout:" + savedOrder.getId());

        return mapToResponse(savedOrder);
    }
    
    @Override
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(String orderId) {
        Order order = findOrderOrThrow(orderId);
        if (!accessControlService.canAccessOrderUserId(order.getUser().getId())) {
            throw new AccessDeniedException("Access denied to this order");
        }
        return mapToResponse(order);
    }

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(readOnly = true)
    public Page<OrderResponse> getMyOrders(Pageable pageable) {
        UUID currentUserId = accessControlService.getCurrentUserId();
        if (currentUserId == null) {
            throw new AccessDeniedException("User authentication is required");
        }
        return orderRepository.findByUserIdOrderByCreatedAtDesc(currentUserId, pageable)
                .map(this::mapToResponse);
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrders(Pageable pageable) {
        return orderRepository.findAllByOrderByCreatedAtDesc(pageable).map(this::mapToResponse);
    }
    
    @Override
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(String userId) {
        if (!accessControlService.canAccessOrderUserId(userId)) {
            throw new AccessDeniedException("Access denied to this user's orders");
        }
        return orderRepository.findByUserId(UUID.fromString(userId)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    @Transactional(readOnly = true)
    public Page<OrderResponse> getUserOrdersPaged(String userId, Pageable pageable) {
        if (!accessControlService.canAccessOrderUserId(userId)) {
            throw new AccessDeniedException("Access denied to this user's orders");
        }
        return orderRepository.findByUserIdOrderByCreatedAtDesc(UUID.fromString(userId), pageable)
                .map(this::mapToResponse);
    }

    @Override
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','MODERATOR','ADMIN')")
    @Transactional(readOnly = true)
    public Page<OrderResponse> getUserOrdersByStatusPaged(String userId, String status, Pageable pageable) {
        if (!accessControlService.canAccessOrderUserId(userId)) {
            throw new AccessDeniedException("Access denied to this user's orders");
        }

        String normalizedStatus = status == null ? "" : status.trim().toUpperCase();
        if (!ALL_STATUSES.contains(normalizedStatus)) {
            throw new BusinessException("INVALID_STATUS",
                    "Status '" + status + "' không hợp lệ. Các status hợp lệ: " + ALL_STATUSES);
        }

        return orderRepository.findByUserIdAndStatusOrderByCreatedAtDesc(
                        UUID.fromString(userId), normalizedStatus, pageable)
                .map(this::mapToResponse);
    }
    
    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrdersByStatus(String status, Pageable pageable) {
        return orderRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(), pageable)
                .map(this::mapToResponse);
    }
    
    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public OrderResponse updateOrderStatus(String orderId, String status) {
        String normalizedStatus = status == null ? "" : status.trim().toUpperCase();
        if (!ALL_STATUSES.contains(normalizedStatus)) {
            throw new BusinessException("INVALID_STATUS", 
                "Status '" + status + "' không hợp lệ. Các status hợp lệ: " + ALL_STATUSES);
        }

        Order order = findOrderOrThrow(orderId);
        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();

        // GUARD 1: Cannot modify an immutable (paid / shipped / delivered / completed) order
        if (IMMUTABLE_STATUSES.contains(currentStatus)) {
            throw new BusinessException("ORDER_IMMUTABLE",
                    "Đơn hàng không thể thay đổi sau khi thanh toán hoặc vận chuyển. Trạng thái hiện tại: " + currentStatus);
        }

        // GUARD 2: Validate allowed transition
        Set<String> allowedNext = ALLOWED_TRANSITIONS.getOrDefault(currentStatus, Set.of());
        if (!allowedNext.contains(normalizedStatus)) {
            throw new BusinessException("INVALID_TRANSITION",
                    String.format("Không thể chuyển từ '%s' sang '%s'. Các trạng thái được phép: %s",
                            currentStatus, normalizedStatus, allowedNext));
        }

        // GUARD 3: If moving to CANCELLED, restore stock
        if (STATUS_CANCELLED.equals(normalizedStatus)) {
            restoreStockOnCancellation(order);
        }

        order.setStatus(normalizedStatus);
        Order updated = orderRepository.save(order);
        createOrderStatusNotification(updated, normalizedStatus);

        triggerRecommendationRefresh("orderStatus:" + updated.getId() + ":" + normalizedStatus);

        return mapToResponse(updated);
    }

    /**
     * Customer-initiated cancellation.
     * Allowed from PENDING through SHIPPED stages (can cancel even while shipping).
     * Cannot cancel after DELIVERED or COMPLETED.
     */
    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse cancelOrder(String orderId) {
        Order order = findOrderOrThrow(orderId);
        if (!accessControlService.canAccessOrderUserId(order.getUser().getId())) {
            throw new AccessDeniedException("Access denied to this order");
        }

        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();

        // Allow cancellation from early to mid stages
        Set<String> cancellableStatuses = Set.of(
                STATUS_PENDING, STATUS_PENDING_PAYMENT, STATUS_PAID, STATUS_CONFIRMED, 
                STATUS_PROCESSING, STATUS_SHIPPED);
        if (!cancellableStatuses.contains(currentStatus)) {
            throw new BusinessException("CANCEL_NOT_ALLOWED",
                    "Đơn hàng không thể hủy sau khi đã giao. Trạng thái hiện tại: " + currentStatus);
        }

        restoreStockOnCancellation(order);

        // AUTO-REFUND: Nếu đơn đã thanh toán VNPay, hoàn tiền vào ví
        boolean hasSuccessfulPayment = paymentRepository
                .existsByOrderIdAndStatusIgnoreCase(order.getId(), "SUCCESS");
        if (hasSuccessfulPayment && order.getTotal() != null && order.getTotal().compareTo(java.math.BigDecimal.ZERO) > 0) {
            try {
                walletService.refundOrder(
                        order.getUser().getId(),
                        order.getId(),
                        order.getTotal(),
                        "Hoàn tiền hủy đơn hàng #" + order.getId().toString().substring(0, 8)
                );
                log.info("Auto-refunded {} to wallet for cancelled order {}", order.getTotal(), order.getId());
            } catch (Exception ex) {
                log.error("Failed to auto-refund wallet for order {}: {}", order.getId(), ex.getMessage());
                // Don't block cancellation — refund can be processed manually
            }
        }

        order.setStatus(STATUS_CANCELLED);
        Order updated = orderRepository.save(order);
        createOrderStatusNotification(updated, STATUS_CANCELLED);

        triggerRecommendationRefresh("orderCancelled:" + updated.getId());
        return mapToResponse(updated);
    }

    private void createOrderStatusNotification(Order order, String status) {
        if (order == null || order.getUser() == null || order.getUser().getId() == null) {
            return;
        }

        String normalized = status == null ? "UPDATED" : status.trim().toUpperCase();
        String title = "Cap nhat don hang";
        String content = "Don hang " + order.getId() + " da chuyen sang trang thai " + normalized + ".";

        Notification notification = Notification.builder()
                .user(order.getUser())
                .title(title)
                .content(content)
                .type("ORDER_STATUS")
                .referenceId(order.getId())
                .isRead(false)
                .build();
        notificationRepository.save(notification);

        // Send email notification (async, non-blocking)
        try {
            String userEmail = order.getUser().getEmail();
            if (userEmail != null && !userEmail.isBlank()) {
                String totalFormatted = VmFormatUtils.formatVndSymbol(order.getTotal());
                emailService.sendOrderStatusUpdateEmail(
                        userEmail,
                        order.getId().toString(),
                        normalized,
                        totalFormatted
                );
            }
        } catch (Exception ex) {
            log.warn("Failed to send order status email for order {}: {}", order.getId(), ex.getMessage());
        }
    }

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse confirmOrderReceived(String orderId) {
        Order order = findOrderOrThrow(orderId);
        if (!accessControlService.canAccessOrderUserId(order.getUser().getId())) {
            throw new AccessDeniedException("Access denied to this order");
        }

        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();
        if (STATUS_DELIVERED.equals(currentStatus) || STATUS_COMPLETED.equals(currentStatus)) {
            return mapToResponse(order);
        }
        if (!STATUS_SHIPPED.equals(currentStatus)) {
            throw new BusinessException("INVALID_TRANSITION",
                    "Only shipped orders can be confirmed as received");
        }

        order.setStatus(STATUS_DELIVERED);
        Order updated = orderRepository.save(order);
        triggerRecommendationRefresh("confirmReceived:" + updated.getId());
        return mapToResponse(updated);
    }

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderResponse requestReturn(String orderId, com.example.order.dto.ReturnOrderRequest request) {
        Order order = findOrderOrThrow(orderId);
        if (!accessControlService.canAccessOrderUserId(order.getUser().getId())) {
            throw new AccessDeniedException("Access denied to this order");
        }

        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();
        if (!STATUS_DELIVERED.equals(currentStatus) && !STATUS_COMPLETED.equals(currentStatus)) {
            throw new BusinessException("RETURN_NOT_ALLOWED", "Chỉ có thể yêu cầu trả hàng cho đơn hàng đã giao thành công.");
        }

        order.setStatus(STATUS_RETURN_REQUESTED);
        if (request != null) {
            if (request.getReason() != null) {
                order.setReturnReason(request.getReason());
            }
            if (request.getImageUrl() != null) {
                order.setReturnImages(request.getImageUrl());
            }
        }
        Order updated = orderRepository.save(order);
        createOrderStatusNotification(updated, STATUS_RETURN_REQUESTED);
        return mapToResponse(updated);
    }

    /**
     * Staff duyệt yêu cầu trả hàng.
     * Flow: RETURN_REQUESTED → RETURN_APPROVED → (auto) restock + refund → REFUNDED
     */
    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public OrderResponse approveReturn(String orderId, String staffNote) {
        Order order = findOrderOrThrow(orderId);
        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();

        if (!STATUS_RETURN_REQUESTED.equals(currentStatus)) {
            throw new BusinessException("INVALID_TRANSITION",
                    "Chỉ có thể duyệt đơn hàng đang ở trạng thái RETURN_REQUESTED. Trạng thái hiện tại: " + currentStatus);
        }

        // 1. Set status to RETURN_APPROVED
        order.setStatus(STATUS_RETURN_APPROVED);
        if (staffNote != null && !staffNote.isBlank()) {
            order.setReturnStaffNote(staffNote);
        }

        // 2. Restock: trả hàng về kho
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        for (OrderItem item : items) {
            if (item.getVariant() != null) {
                try {
                    inventoryStockService.increaseStock(item.getVariant().getId(), item.getQuantity(), null);
                    log.info("Restocked {} units of variant {} for return of order {}",
                            item.getQuantity(), item.getVariant().getId(), order.getId());
                } catch (Exception ex) {
                    log.error("Failed to restock variant {} for return of order {}: {}",
                            item.getVariant().getId(), order.getId(), ex.getMessage());
                    throw new BusinessException("RESTOCK_FAILED", "Không thể nhập lại kho. Vui lòng thử lại.");
                }
            }
        }

        // 3. Refund: hoàn tiền vào ví nếu đã thanh toán online
        boolean hasSuccessfulPayment = paymentRepository
                .existsByOrderIdAndStatusIgnoreCase(order.getId(), "SUCCESS");
        java.math.BigDecimal refundAmount = order.getTotal() != null ? order.getTotal() : java.math.BigDecimal.ZERO;

        if (hasSuccessfulPayment && refundAmount.compareTo(java.math.BigDecimal.ZERO) > 0) {
            try {
                walletService.refundReturn(
                        order.getUser().getId(),
                        order.getId(),
                        refundAmount,
                        "Hoàn tiền trả hàng đơn #" + order.getId().toString().substring(0, 8)
                );
                order.setRefundAmount(refundAmount);
                log.info("Refunded {} to wallet for return of order {}", refundAmount, order.getId());
            } catch (Exception ex) {
                log.error("Failed to refund wallet for return of order {}: {}", order.getId(), ex.getMessage());
                // Don't block approval — refund can be processed manually
            }
        }

        // 4. Transition to REFUNDED
        order.setStatus(STATUS_REFUNDED);
        Order updated = orderRepository.save(order);
        createOrderStatusNotification(updated, STATUS_REFUNDED);

        return mapToResponse(updated);
    }

    /**
     * Staff từ chối yêu cầu trả hàng.
     */
    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public OrderResponse rejectReturn(String orderId, String staffNote) {
        Order order = findOrderOrThrow(orderId);
        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();

        if (!STATUS_RETURN_REQUESTED.equals(currentStatus)) {
            throw new BusinessException("INVALID_TRANSITION",
                    "Chỉ có thể từ chối đơn hàng đang ở trạng thái RETURN_REQUESTED. Trạng thái hiện tại: " + currentStatus);
        }

        order.setStatus(STATUS_RETURN_REJECTED);
        if (staffNote != null && !staffNote.isBlank()) {
            order.setReturnStaffNote(staffNote);
        }
        Order updated = orderRepository.save(order);
        createOrderStatusNotification(updated, STATUS_RETURN_REJECTED);

        return mapToResponse(updated);
    }

    
    @Override
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public void deleteOrder(String orderId) {
        Order order = findOrderOrThrow(orderId);

        // GUARD: Do NOT delete orders with successful payments
        boolean hasSuccessfulPayment = paymentRepository
                .existsByOrderIdAndStatusIgnoreCase(order.getId(), "SUCCESS");
        if (hasSuccessfulPayment) {
            throw new BusinessException("ORDER_HAS_PAYMENT",
                    "Cannot delete an order that has a successful payment. Consider cancelling it instead.");
        }

        // GUARD: Do NOT delete shipped or delivered orders
        String currentStatus = order.getStatus() == null ? "" : order.getStatus().trim().toUpperCase();
        if (IMMUTABLE_STATUSES.contains(currentStatus)) {
            throw new BusinessException("ORDER_IMMUTABLE",
                    "Cannot delete an order that is already shipped, delivered, or completed.");
        }

        // Perform hard delete (acceptable here since guards prevent deletion of significant orders)
        orderRepository.delete(order);
    }
    
    /**
     * Restore product stock when an order is cancelled.
     * Only restores for orders that have NOT yet been paid (no successful payment).
     */
    private void restoreStockOnCancellation(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        boolean hasSuccessfulPayment = paymentRepository
                .existsByOrderIdAndStatusIgnoreCase(order.getId(), "SUCCESS");

        if (hasSuccessfulPayment) {
            // Payment was already processed — cannot restore stock via cancellation.
            // This case should already be blocked by the IMMUTABLE_STATUSES guard,
            // but we defend here as a safety net.
            log.warn("Cancellation attempted on order {} which has a successful payment. Stock will NOT be restored.",
                    order.getId());
            return;
        }

        for (OrderItem item : items) {
            try {
                if (item.getVariant() != null) {
                    inventoryStockService.increaseStock(
                            item.getVariant().getId(),
                            item.getQuantity(),
                            null
                    );
                    log.info("Restored {} units of variant {} on cancellation of order {}",
                            item.getQuantity(), item.getVariant().getId(), order.getId());
                }
            } catch (Exception ex) {
                log.error("Failed to restore stock for variant {} on cancellation of order {}: {}",
                        item.getVariant() != null ? item.getVariant().getId() : "null",
                        order.getId(), ex.getMessage());
                // Re-throw so the transaction rolls back
                throw new BusinessException("STOCK_RESTORE_FAILED",
                        "Failed to restore stock. Order cancellation aborted.");
            }
        }
    }

    private Order findOrderOrThrow(String orderId) {
        return orderRepository.findById(UUID.fromString(orderId))
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));
    }
    
    private OrderResponse mapToResponse(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        List<OrderItemResponse> itemResponses = items.stream()
                .map(this::mapItemToResponse)
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUser().getId().toString())
                .totalAmount(order.getTotal())
                .shippingAddress(order.getShippingAddress())
                .shippingPhone(order.getShippingPhone())
                .paymentMethod(order.getPaymentMethod() != null ? order.getPaymentMethod().getName() : null)
                .notes(order.getNotes())
                .shippingFee(order.getShippingFee())
                .voucherCode(order.getVoucherCode())
                .discountAmount(order.getDiscountAmount())
                .status(order.getStatus())
                .items(itemResponses)
                .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
                .updatedAt(order.getUpdatedAt() != null ? order.getUpdatedAt().toString() : null)
                // Formatted fields
                .totalAmountFormatted(VmFormatUtils.formatVndSymbol(order.getTotal()))
                .shippingFeeFormatted(VmFormatUtils.formatVndSymbol(order.getShippingFee()))
                .discountAmountFormatted(VmFormatUtils.formatVndSymbol(order.getDiscountAmount()))
                .createdAtFormatted(VmFormatUtils.formatDatetime(order.getCreatedAt()))
                .updatedAtFormatted(VmFormatUtils.formatDatetime(order.getUpdatedAt()))
                .build();
    }
    
    private OrderItemResponse mapItemToResponse(OrderItem item) {
        if (item == null || item.getVariant() == null || item.getVariant().getProduct() == null) {
            return OrderItemResponse.builder()
                    .id(item != null && item.getId() != null ? item.getId().toString() : null)
                    .variantId(null)
                    .productId(null)
                    .productName(item != null ? item.getProductName() : null)
                    .price(item != null ? item.getPrice() : null)
                    .quantity(item != null ? item.getQuantity() : null)
                    .build();
        }

        return OrderItemResponse.builder()
                .id(item.getVariant().getId().toString())
                .variantId(item.getVariant().getId().toString())
                .productId(item.getVariant().getProduct().getId().toString())
                .productName(item.getProductName() != null ? item.getProductName() : item.getVariant().getProduct().getName())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .build();
    }

    private ProductVariant resolveVariant(CreateOrderItemRequest request) {
        if (request.getVariantId() != null && !request.getVariantId().isBlank()) {
            return productVariantRepository.findById(UUID.fromString(request.getVariantId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", request.getVariantId()));
        }

        UUID productId = UUID.fromString(request.getProductId());
        return productVariantRepository.findFirstByProductIdOrderByIdAsc(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Variant", "productId", request.getProductId()));
    }

    private java.math.BigDecimal resolveUnitPrice(ProductVariant variant) {
        if (variant == null) {
            throw new BusinessException("INVALID_VARIANT", "Variant is not valid");
        }

        java.math.BigDecimal directPrice = firstPositive(variant.getSalePrice(), variant.getPrice());
        if (directPrice != null) {
            return directPrice;
        }

        java.math.BigDecimal fromCost = productCostRepository
                .findTopByVariantIdOrderByCreatedAtDescIdDesc(variant.getId())
                .map(com.example.product.entity.ProductCost::getSalePrice)
                .orElse(null);
        if (fromCost != null && fromCost.compareTo(java.math.BigDecimal.ZERO) > 0) {
            return fromCost;
        }

        if (variant.getProduct() != null && variant.getProduct().getId() != null) {
            try {
                ProductResponse product = productService.getProductById(variant.getProduct().getId().toString());
                java.math.BigDecimal catalogPrice =
                        firstPositive(product.getSalePrice(), product.getCurrentPrice(), product.getPrice());
                if (catalogPrice != null) {
                    return catalogPrice;
                }
            } catch (Exception ex) {
                log.warn("Failed to resolve price from catalog for variant {}: {}", variant.getId(), ex.getMessage());
            }
        }

        throw new BusinessException("INVALID_VARIANT", "Product price is not configured");
    }

    private PaymentMethod resolvePaymentMethod(String paymentMethodCode) {
        String displayName = paymentMethodCode == null || paymentMethodCode.isBlank()
                ? "Cash on Delivery"
                : paymentMethodCode.trim();

        return paymentMethodRepository.findByNameIgnoreCase(displayName)
                .orElseGet(() -> paymentMethodRepository.save(PaymentMethod.builder()
                        .name(displayName)
                        .build()));
    }

    private PaymentMethod resolveCheckoutPaymentMethod(CheckoutRequest request) {
        if (request.getPaymentMethodId() != null && !request.getPaymentMethodId().isBlank()) {
            try {
                UUID paymentMethodId = UUID.fromString(request.getPaymentMethodId());
                return paymentMethodRepository.findById(paymentMethodId)
                        .orElseThrow(() -> new BusinessException("PAYMENT_FAILED", "Payment method does not exist"));
            } catch (IllegalArgumentException ex) {
                throw new BusinessException("PAYMENT_FAILED", "paymentMethodId must be a valid UUID");
            }
        }

        String methodName = request.getPaymentMethod();
        if (methodName == null || methodName.isBlank()) {
            methodName = "Cash on Delivery";
        }
        final String resolvedMethodName = methodName;

        return paymentMethodRepository.findByNameIgnoreCase(resolvedMethodName)
            .orElseGet(() -> paymentMethodRepository.save(PaymentMethod.builder().name(resolvedMethodName).build()));
    }

    /** Fallback chain: returns the first non-null, positive BigDecimal, or null. */
    private java.math.BigDecimal firstPositive(java.math.BigDecimal... prices) {
        for (java.math.BigDecimal p : prices) {
            if (p != null && p.compareTo(java.math.BigDecimal.ZERO) > 0) {
                return p;
            }
        }
        return null;
    }

    private void triggerRecommendationRefresh(String reason) {
        CompletableFuture.runAsync(() -> {
            try {
                if (recommendationMiningCoordinator != null) {
                    recommendationMiningCoordinator.runMining();
                }
            } catch (Exception ex) {
                log.warn("Recommendation refresh failed for [{}]: {}", reason, ex.getMessage());
            }
        });
    }

    private record ResolvedOrderItem(CreateOrderItemRequest request, ProductVariant variant) {
    }
}
