package com.example.promotion.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PromotionStatusRequest {

    @NotNull(message = "isActive is required")
    private Boolean isActive;
}
