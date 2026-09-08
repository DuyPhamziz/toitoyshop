package com.example.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateCommentRequest {

    private String productId;

    private String content;

    @Min(1)
    @Max(5)
    private Integer rating;

    /**
     * Type of review entry: "COMMENT" (no purchase required) or "RATING" (purchase required).
     * Defaults to "COMMENT" if null.
     */
    private String type;
}
