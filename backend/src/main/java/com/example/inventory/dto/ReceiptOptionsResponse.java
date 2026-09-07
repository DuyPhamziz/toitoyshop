package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ReceiptOptionsResponse {

    private List<SimpleOptionResponse> suppliers;
    private List<SimpleOptionResponse> warehouses;
    private List<VariantOptionResponse> variants;
    private List<SimpleOptionResponse> categories;
}
