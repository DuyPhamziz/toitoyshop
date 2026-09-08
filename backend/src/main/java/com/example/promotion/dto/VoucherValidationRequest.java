package com.example.promotion.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class VoucherValidationRequest {

    @NotBlank(message = "Voucher code is required")
    @Pattern(regexp = "^[A-Z0-9_-]+$", message = "Invalid voucher code format")
    private String code;

    /** Optional: subtotal of the cart so we can validate minOrderAmount */
    private Double subtotal;
}
