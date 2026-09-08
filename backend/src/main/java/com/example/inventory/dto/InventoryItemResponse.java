package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class InventoryItemResponse {

    private String warehouseId;
    private String variantId;
    private Integer quantity;
}
