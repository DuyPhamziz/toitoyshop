package com.example.review.dto;

import com.example.product.dto.ProductResponse;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ProductCommunityRankingResponse {

    private ProductResponse product;
    private Double averageRating;
    private Long ratingCount;
    private Long likeCount;
}
