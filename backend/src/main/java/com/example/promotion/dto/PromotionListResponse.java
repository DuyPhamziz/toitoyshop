package com.example.promotion.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PromotionListResponse {

    private String id;
    private String name;
    private String code;
    private String type;
    private Integer percent;
    private String startTime;
    private String endTime;
    private Boolean isActive;
    private Integer maxUsage;
    private Integer currentUsage;
    private Boolean isPublic;
    private Integer targetCount;
    private String scope;
}
