package com.example.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateSupplierRequest {

    @NotBlank(message = "Supplier name is required")
    private String name;

    private String phone;
    private String email;
    private String addressId;
}
