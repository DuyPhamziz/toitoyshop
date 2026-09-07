package com.example.payment.service;

import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.inventory.service.InventoryStockService;
import com.example.order.entity.Order;
import com.example.order.entity.OrderItem;
import com.example.order.entity.Payment;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentRepository;
import com.example.payment.config.VnPayConfig;
import com.example.payment.dto.PaymentStatusResponse;
import com.example.payment.util.VnPayUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryStockService inventoryStockService;
    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;
    private final VnPayConfig vnPayConfig;

    @Override
    public String createVnPayUrl(UUID orderId, String ipAddress) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId.toString()));

        if (!"PENDING_PAYMENT".equals(order.getStatus())) {
            throw new BusinessException("INVALID_ORDER_STATUS", "Order is not in PENDING_PAYMENT status");
        }

        // GUARD: Do not allow payment for already-immutable orders
        Set<String> immutableStatuses = Set.of("PAID", "SHIPPED", "DELIVERED", "COMPLETED");
        if (immutableStatuses.contains(order.getStatus())) {
            throw new BusinessException("ORDER_IMMUTABLE",
                    "This order cannot accept payments as it is already in a final state.");
        }

        // Reuse existing PENDING payment txnRef or create a fresh one for retries
        Payment existingPayment = paymentRepository.findTopByOrder_IdOrderByCreatedAtDesc(orderId).orElse(null);

        String txnRef;
        if (existingPayment == null || "FAILED".equals(existingPayment.getStatus())) {
            txnRef = UUID.randomUUID().toString().replace("-", "").substring(0, 20);
            Payment newPayment = Payment.builder()
                    .order(order)
                    .method("VNPAY")
                    .status("PENDING")
                    .transactionRef(txnRef)
                    .amount(order.getTotal())
                    .build();
            paymentRepository.save(newPayment);
        } else {
            txnRef = existingPayment.getTransactionRef();
        }

        String safeIp = (ipAddress != null && !ipAddress.isBlank()) ? ipAddress : "127.0.0.1";
        BigDecimal amount = order.getTotal() != null ? order.getTotal() : BigDecimal.ZERO;

        Map<String, String> params = new LinkedHashMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", vnPayConfig.getTmnCode());
        params.put("vnp_Amount", String.valueOf(amount.multiply(BigDecimal.valueOf(100)).longValue()));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan don hang " + orderId);
        params.put("vnp_OrderType", "billpayment");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        params.put("vnp_IpAddr", safeIp);
        params.put("vnp_CreateDate", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")));

        return VnPayUtil.buildPaymentUrl(vnPayConfig.getPayUrl(), params, vnPayConfig.getHashSecret());
    }

    @Override
    public String handleVnPayReturn(Map<String, String> params) {
        String frontendUrl = vnPayConfig.getFrontendReturnUrl();

        if (!VnPayUtil.verifySignature(params, vnPayConfig.getHashSecret())) {
            return frontendUrl + "?success=false&message=INVALID_SIGNATURE";
        }

        String txnRef = params.get("vnp_TxnRef");
        String responseCode = params.get("vnp_ResponseCode");

        Payment payment = paymentRepository.findByTransactionRef(txnRef).orElse(null);
        if (payment == null) {
            return frontendUrl + "?success=false&message=PAYMENT_NOT_FOUND";
        }

        // GUARD: Idempotency — if payment already processed, return immediately
        if ("SUCCESS".equalsIgnoreCase(payment.getStatus())) {
            return frontendUrl + "?success=true&orderId=" + payment.getOrder().getId() + "&message=already_processed";
        }
        if ("FAILED".equalsIgnoreCase(payment.getStatus())) {
            return frontendUrl + "?success=false&orderId=" + payment.getOrder().getId() + "&message=already_failed";
        }

        Order order = payment.getOrder();
        List<OrderItem> orderItems = orderItemRepository.findByOrderId(order.getId());

        if ("00".equals(responseCode)) {
            // SECURITY: Validate transaction amount against order total to prevent price tampering
            String vnpAmountStr = params.get("vnp_Amount");
            if (vnpAmountStr != null && order.getTotal() != null) {
                long expectedVnpAmount = order.getTotal().multiply(BigDecimal.valueOf(100)).longValue();
                long actualVnpAmount;
                try {
                    actualVnpAmount = Long.parseLong(vnpAmountStr);
                } catch (NumberFormatException e) {
                    actualVnpAmount = -1;
                }
                if (expectedVnpAmount != actualVnpAmount) {
                    payment.setStatus("FAILED");
                    payment.setPayTime(OffsetDateTime.now());
                    paymentRepository.save(payment);
                    for (OrderItem item : orderItems) {
                        inventoryStockService.releaseReservedStock(item.getVariant().getId(), item.getQuantity());
                    }
                    return frontendUrl + "?success=false&orderId=" + order.getId() + "&message=AMOUNT_MISMATCH";
                }
            }

            payment.setStatus("SUCCESS");
            payment.setPayTime(OffsetDateTime.now());
            paymentRepository.save(payment);

            // Move order to PAID — this is a valid transition from PENDING_PAYMENT
            order.setStatus("PAID");
            orderRepository.save(order);

            // Commit reserved stock — decreases actual quantity
            for (OrderItem item : orderItems) {
                inventoryStockService.commitReservedStock(item.getVariant().getId(), item.getQuantity());
            }

            // Clear cart after successful payment
            cartRepository.findByUserId(order.getUser().getId()).ifPresent(cart ->
                    cartItemRepository.deleteByCartId(cart.getId())
            );

            return frontendUrl + "?success=true&orderId=" + order.getId();
        } else {
            payment.setStatus("FAILED");
            payment.setPayTime(OffsetDateTime.now());
            paymentRepository.save(payment);

            // Release reserved stock — order stays PENDING_PAYMENT so user can retry
            for (OrderItem item : orderItems) {
                inventoryStockService.releaseReservedStock(item.getVariant().getId(), item.getQuantity());
            }

            return frontendUrl + "?success=false&orderId=" + order.getId() + "&code=" + responseCode;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentStatusResponse getPaymentStatus(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId.toString()));

        Payment payment = paymentRepository.findTopByOrder_IdOrderByCreatedAtDesc(orderId).orElse(null);

        return new PaymentStatusResponse(
                orderId.toString(),
                order.getStatus(),
                payment != null ? payment.getStatus() : null,
                payment != null ? payment.getTransactionRef() : null,
                payment != null ? payment.getAmount() : null
        );
    }
}
