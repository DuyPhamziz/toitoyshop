package com.example.review.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CommentSummaryResponse {

    private String productId;
    private Double averageRating;
    private Long ratingCount;
    private Long likeCount;
}
