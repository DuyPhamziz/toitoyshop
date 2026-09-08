package com.example.cart.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddToCartRequest {

    @JsonAlias({"user_id"})
    private String userId;

    @JsonAlias({"variant_id"})
    @NotBlank(message = "variantId is required")
    private String variantId;

    @Min(value = 1, message = "quantity must be at least 1")
    private Integer quantity = 1;
}
