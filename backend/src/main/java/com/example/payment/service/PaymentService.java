package com.example.payment.service;

import com.example.payment.dto.PaymentStatusResponse;

import java.util.Map;
import java.util.UUID;

public interface PaymentService {

    /**
     * Create a VNPay payment URL for the given order.
     *
     * @param orderId   UUID of the order (must be in PENDING_PAYMENT status)
     * @param ipAddress client IP address to pass to VNPay
     * @return URL to redirect the user to VNPay gateway
     */
    String createVnPayUrl(UUID orderId, String ipAddress);

    /**
     * Process VNPay callback parameters.
     * Verifies HMAC signature, updates order/payment status, commits or releases reserved stock.
     *
     * @param params all query parameters received from VNPay callback
     * @return frontend redirect URL with result params
     */
    String handleVnPayReturn(Map<String, String> params);

    /**
     * Get current payment and order status for an order.
     *
     * @param orderId UUID of the order
     * @return PaymentStatusResponse containing both statuses
     */
    PaymentStatusResponse getPaymentStatus(UUID orderId);
}
