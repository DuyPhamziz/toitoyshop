package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class VariantOptionResponse {

    private String id;
    private String productId;
    private String sku;
    private String productName;
    private String color;
    private String size;
    private String version;
}
