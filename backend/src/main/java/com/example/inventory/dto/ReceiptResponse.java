package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class ReceiptResponse {

    private String id;
    private String supplierId;
    private String date;
    private BigDecimal totalAmount;
    private List<ReceiptItemResponse> items;
}
