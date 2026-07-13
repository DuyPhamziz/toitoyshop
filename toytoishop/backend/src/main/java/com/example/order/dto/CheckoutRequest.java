package com.example.order.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CheckoutRequest {

    @JsonAlias({"user_id"})
    @NotBlank(message = "userId is required")
    private String userId;

    @JsonAlias({"payment_method_id"})
    private String paymentMethodId;

    private String paymentMethod;

    // Shipping information
    private String shippingAddress;

    @NotBlank(message = "Số điện thoại là bắt buộc")
    @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ (phải gồm 10-11 chữ số, bắt đầu bằng 0)")
    private String shippingPhone;

    private String shippingName;

    /** Voucher code to apply at checkout — validated server-side */
    private String voucherCode;

    /**
     * Frontend-calculated order total for data-integrity validation.
     * Backend re-calculates from cart items and rejects if diff > 0.01 VND.
     */
    @jakarta.validation.constraints.DecimalMin(value = "0.0", message = "Total amount must be non-negative")
    private java.math.BigDecimal totalAmount;
}
