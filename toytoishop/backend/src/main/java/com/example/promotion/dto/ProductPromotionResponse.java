package com.example.promotion.dto;

import lombok.Builder;
import lombok.Getter;

/**
 * Response trả về khi query promotions cho một sản phẩm cụ thể.
 * Bao gồm cả promotions đã hết hạn để hiển thị thông tin "dự kiến mở lại".
 */
@Getter
@Builder
public class ProductPromotionResponse {

    private String id;
    private String name;
    private String code;
    private String type;           // PERCENT | FREESHIP | FIXED_AMOUNT
    private Integer percent;
    private String description;
    private String startTime;
    private String endTime;

    /** Cờ active (có thể bị tắt bởi staff). */
    private Boolean active;

    /** Cờ hiển thị ở trang khuyến mãi công khai. */
    private Boolean isPublic;

    /**
     * Trạng thái thực tế:
     *   ACTIVE     — đang chạy và isActive=true
     *   UPCOMING   — chưa đến ngày bắt đầu
     *   EXPIRED    — đã hết hạn
     *   INACTIVE   — bị tắt bởi staff
     */
    private String status;

    private Integer maxUsage;
    private Integer currentUsage;
    private Double minOrderAmount;
    private Double maxDiscountAmount;

    /** Dự kiến mở lại — hiển thị khi status=EXPIRED hoặc INACTIVE. */
    private String plannedReopenAt;

    /**
     * Chuỗi mô tả giảm giá dự kiến.
     * VD: "Giảm 15% (tối đa 20.000đ) → tiết kiệm 20.000đ"
     *     "Miễn phí vận chuyển"
     */
    private String discountPreview;
}
