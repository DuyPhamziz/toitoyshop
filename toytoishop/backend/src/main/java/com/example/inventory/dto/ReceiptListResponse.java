package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class ReceiptListResponse {

    private String id;
    private String supplierId;
    private String supplierName;
    private String date;
    private BigDecimal totalAmount;
}
