package com.example.product.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

/**
 * Create product request DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateProductRequest {
    
    @NotBlank(message = "Product name is required")
    private String name;
    
    private String description;
    
    @NotNull(message = "Category ID is required")
    private String categoryId;
    
    @NotNull(message = "Cost price is required")
    @DecimalMin(value = "0.00", message = "Cost price must be greater than or equal to 0")
    private BigDecimal costPrice;

    @DecimalMin(value = "0.00", message = "Profit amount must be greater than or equal to 0")
    private BigDecimal profitAmount;

    @DecimalMin(value = "0.00", message = "Deduction amount must be greater than or equal to 0")
    private BigDecimal deductionAmount;

    @DecimalMin(value = "0.00", message = "Labor cost must be greater than or equal to 0")
    private BigDecimal laborCost;

    @DecimalMin(value = "0.00", message = "Other cost must be greater than or equal to 0")
    private BigDecimal otherCost;

    @DecimalMin(value = "0.00", message = "Sale price must be greater than or equal to 0")
    private BigDecimal salePrice;

    private String imageUrl;

    private List<String> imageUrls;

    @Builder.Default
    private Boolean isActive = true;
    
    @Min(value = 0, message = "Stock quantity cannot be negative")
    @Builder.Default
    private Integer stockQuantity = 0;
}
