package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class ReceiptItemResponse {

    private String variantId;
    private Integer quantity;
    private BigDecimal unitPrice;
}
