package com.example.promotion.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class PromotionDetailResponse {

    private String id;
    private String name;
    private String code;
    private String type;
    private Integer percent;
    private String description;
    private String startTime;
    private String endTime;
    private Boolean isActive;

    // Voucher fields
    private Integer maxUsage;
    private Integer currentUsage;
    private Double minOrderAmount;
    private Double maxDiscountAmount;
    private Boolean isPublic;

    // Targeting
    private List<String> productIds;
    private List<String> categoryIds;

    /** Dự kiến mở lại — hiển thị cho khách khi khuyến mãi hết hạn. */
    private String plannedReopenAt;
}
