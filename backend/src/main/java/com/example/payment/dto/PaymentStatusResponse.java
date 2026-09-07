package com.example.payment.dto;

import java.math.BigDecimal;

public record PaymentStatusResponse(
        String orderId,
        String orderStatus,
        String paymentStatus,
        String transactionRef,
        BigDecimal amount
) {}
