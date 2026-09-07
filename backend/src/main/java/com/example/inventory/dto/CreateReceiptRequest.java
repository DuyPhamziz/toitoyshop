package com.example.inventory.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateReceiptRequest {

    @NotBlank(message = "Supplier ID is required")
    private String supplierId;

    private String date;

    private String warehouseId;

    private String note;

    @NotEmpty(message = "Receipt items are required")
    @Valid
    private List<CreateReceiptItemRequest> items;
}
