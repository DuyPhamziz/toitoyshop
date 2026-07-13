package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SupplierResponse {

    private String id;
    private String name;
    private String phone;
    private String email;
    private String addressId;
    private String createdAt;
}
