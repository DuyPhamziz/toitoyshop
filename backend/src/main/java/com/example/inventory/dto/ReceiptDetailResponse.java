package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class ReceiptDetailResponse {

    private String id;
    private String supplierId;
    private String supplierName;
    private String date;
    private BigDecimal totalAmount;
    private String note;
    private List<ReceiptDetailItemResponse> items;
}
