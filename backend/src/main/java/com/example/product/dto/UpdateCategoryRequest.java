package com.example.product.dto;

import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateCategoryRequest {

    @Size(max = 100, message = "Category name must not exceed 100 characters")
    private String name;

    @Size(max = 150, message = "Slug must not exceed 150 characters")
    private String slug;

    private UUID parentId;

    private String description;

    private String imageUrl;

    private Integer displayOrder;
}
