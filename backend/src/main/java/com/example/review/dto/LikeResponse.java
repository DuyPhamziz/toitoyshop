package com.example.review.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class LikeResponse {

    private String userId;
    private String productId;
}
