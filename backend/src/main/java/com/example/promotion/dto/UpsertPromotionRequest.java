package com.example.promotion.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UpsertPromotionRequest {

    @NotBlank(message = "Promotion name is required")
    private String name;

    /** Mã voucher — duy nhất, viết HOA, không có khoảng trắng */
    @Size(max = 50, message = "Code must be at most 50 characters")
    @Pattern(regexp = "^$|^[A-Z0-9_-]+$", message = "Code must contain only uppercase letters, numbers, underscores and hyphens")
    private String code;

    /** Loại khuyến mãi: PERCENT | FREESHIP | FIXED_AMOUNT */
    private String type = "PERCENT";

    @NotNull(message = "Percent is required")
    @Min(value = 1, message = "Percent must be at least 1")
    @Max(value = 100, message = "Percent must be at most 100")
    private Integer percent;

    private String description;

    @NotBlank(message = "Start time is required")
    private String startTime;

    @NotBlank(message = "End time is required")
    private String endTime;

    private Boolean isActive;

    /** Số lượt sử dụng tối đa — null = không giới hạn */
    private Integer maxUsage;

    /** Đơn hàng tối thiểu để áp dụng */
    private Double minOrderAmount;

    /** Số tiền giảm tối đa (cho loại PERCENT) */
    private Double maxDiscountAmount;

    /** Hiển thị ở trang khuyến mãi công khai */
    private Boolean isPublic;

    private List<String> productIds;

    private List<String> categoryIds;

    /** Dự kiến mở lại khuyến mãi — hiển thị cho khách khi khuyến mãi hết hạn. */
    private String plannedReopenAt;
}
