package com.example.promotion.dto;

import lombok.Builder;
import lombok.Getter;

/** DTO for the public /promotions page — only safe fields exposed */
@Getter
@Builder
public class PublicPromotionResponse {

    private String id;
    private String name;
    private String code;
    private String type;
    private Integer percent;
    private String description;
    private String startTime;
    private String endTime;
    private Double minOrderAmount;
    private Double maxDiscountAmount;
}
