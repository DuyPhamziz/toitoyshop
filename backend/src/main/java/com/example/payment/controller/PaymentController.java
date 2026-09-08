package com.example.payment.controller;

import com.example.order.entity.Order;
import com.example.order.repository.OrderRepository;
import com.example.payment.dto.PaymentStatusResponse;
import com.example.payment.service.PaymentService;
import com.example.payment.service.VietQRService;
import com.example.security.AccessControlService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final VietQRService vietQRService;
    private final OrderRepository orderRepository;
    private final AccessControlService accessControlService;

    /**
     * GET /payments/vietqr/{orderId}
     * Generates a VietQR quick payment code for bank transfer.
     */
    @GetMapping("/payments/vietqr/{orderId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<VietQRService.VietQRInfoResponse> getVietQRPayment(
            @PathVariable("orderId") String orderIdStr) {
        
        if (!accessControlService.canAccessOrderUserId(orderIdStr)) {
            throw new AccessDeniedException("You can only access VietQR for your own orders");
        }

        UUID orderId = UUID.fromString(orderIdStr);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        double amount = order.getTotal() != null ? order.getTotal().doubleValue() : 0.0;
        long shortNumericId = Math.abs(orderId.getMostSignificantBits() % 1_000_000L);

        VietQRService.VietQRInfoResponse response = vietQRService.generateQR(shortNumericId, amount);
        return ResponseEntity.ok(response);
    }

    /**
     * POST /payments/vnpay/create
     * Creates a VNPay payment URL for the given order.
     * Requires the order to be in PENDING_PAYMENT status.
     * SECURITY: Verifies that the authenticated user owns the order.
     */
    @PostMapping("/payments/vnpay/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Map<String, String>> createPaymentUrl(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails,
            HttpServletRequest request) {


        String orderIdStr = body.get("orderId");
        if (orderIdStr == null || orderIdStr.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        UUID orderId = UUID.fromString(orderIdStr);

        // SECURITY FIX: Verify user owns this order before creating payment
        if (!accessControlService.canAccessOrderUserId(orderIdStr)) {
            throw new AccessDeniedException("You can only create payments for your own orders");
        }

        String ipAddress = getClientIp(request);
        String paymentUrl = paymentService.createVnPayUrl(orderId, ipAddress);

        Map<String, String> response = new HashMap<>();
        response.put("paymentUrl", paymentUrl);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /payments/vnpay-return
     * VNPay redirects the browser here after payment.
     * Verifies signature, updates DB, then redirects to frontend result page.
     */
    @GetMapping("/payments/vnpay-return")
    public ResponseEntity<Void> handleVnPayReturn(@RequestParam Map<String, String> params) {
        String redirectUrl = paymentService.handleVnPayReturn(params);
        return ResponseEntity.status(302)
                .location(URI.create(redirectUrl))
                .build();
    }

    /**
     * GET /orders/{id}/payment-status
     * Returns both payment status and order status for an order.
     * SECURITY: Verifies ownership - users can only view their own payment status
     */
    @GetMapping("/orders/{id}/payment-status")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaymentStatusResponse> getPaymentStatus(
            @PathVariable("id") UUID orderId,
            @AuthenticationPrincipal UserDetails userDetails) {

        // SECURITY FIX: Verify user owns this order before showing payment status
        if (!accessControlService.canAccessOrderUserId(orderId.toString())) {
            throw new AccessDeniedException("You can only view payment status for your own orders");
        }

        return ResponseEntity.ok(paymentService.getPaymentStatus(orderId));
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isBlank() && !"unknown".equalsIgnoreCase(ip)) {
            return ip.split(",")[0].trim();
        }
        ip = request.getHeader("X-Real-IP");
        if (ip != null && !ip.isBlank()) {
            return ip;
        }
        return request.getRemoteAddr();
    }
}
