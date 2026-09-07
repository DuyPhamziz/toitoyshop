package com.example.cart.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateCartItemRequest {

    @JsonAlias({"user_id"})
    private String userId;

    @JsonAlias({"variant_id"})
    @NotBlank(message = "variantId is required")
    private String variantId;

    private Integer quantity;
}
