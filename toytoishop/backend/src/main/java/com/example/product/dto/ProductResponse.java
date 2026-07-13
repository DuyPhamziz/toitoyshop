package com.example.product.dto;

import com.example.common.util.VmFormatUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Product response DTO — đã format tiền tệ VND và ngày giờ Việt Nam.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {
    private String id;
    private String defaultVariantId;
    private String name;
    private String slug;
    private String description;
    private Integer stockQuantity;
    private Integer stock;
    private CategoryResponse category;
    private String imageUrl;
    private String image;
    private List<String> imageUrls;
    private BigDecimal costPrice;
    private BigDecimal profitAmount;
    private BigDecimal deductionAmount;
    private BigDecimal laborCost;
    private BigDecimal otherCost;
    private BigDecimal currentPrice;
    private BigDecimal price;
    private BigDecimal salePrice;
    private Boolean isActive;
    private String createdAt;
    private String updatedAt;

    // ─── Formatted fields — dùng ở frontend ────────────────────────────────────

    /** Giá bán gốc đã format VND. VD: "150.000 ₫" */
    private String priceFormatted;

    /** Giá khuyến mãi đã format VND. VD: "120.000 ₫" */
    private String salePriceFormatted;

    /** Giá hiện tại đã format VND. */
    private String currentPriceFormatted;

    /** Tổng tồn kho đã format. VD: "150" */
    private String stockQuantityFormatted;

    /** Phí vận chuyển giả định. VD: "30.000 ₫" */
    private String estimatedShippingFormatted;

    /** Phí lợi nhuận. VD: "50.000 ₫" */
    private String profitAmountFormatted;

    /** Phí khấu trừ. VD: "5.000 ₫" */
    private String deductionAmountFormatted;

    /** Phí nhân công. VD: "10.000 ₫" */
    private String laborCostFormatted;

    /** Phí khác. VD: "2.000 ₫" */
    private String otherCostFormatted;

    /** Giá cost price (nhập hàng). VD: "80.000 ₫" */
    private String costPriceFormatted;

    /** Ngày tạo: dd/MM/yyyy HH:mm:ss */
    private String createdAtFormatted;

    /** Ngày cập nhật: dd/MM/yyyy HH:mm:ss */
    private String updatedAtFormatted;

    // ─── Lazy-formatted getters — gọi khi cần, không cần builder ───────────────

    public String getPriceFormatted() {
        if (priceFormatted == null && price != null) {
            return VmFormatUtils.formatVndSymbol(price);
        }
        return priceFormatted;
    }

    public String getSalePriceFormatted() {
        if (salePriceFormatted == null && salePrice != null) {
            return VmFormatUtils.formatVndSymbol(salePrice);
        }
        return salePriceFormatted;
    }

    public String getCurrentPriceFormatted() {
        if (currentPriceFormatted == null) {
            BigDecimal current = salePrice != null ? salePrice : currentPrice;
            return current != null ? VmFormatUtils.formatVndSymbol(current) : null;
        }
        return currentPriceFormatted;
    }

    public String getCostPriceFormatted() {
        if (costPriceFormatted == null && costPrice != null) {
            return VmFormatUtils.formatVndSymbol(costPrice);
        }
        return costPriceFormatted;
    }

    public String getProfitAmountFormatted() {
        if (profitAmountFormatted == null && profitAmount != null) {
            return VmFormatUtils.formatVndSymbol(profitAmount);
        }
        return profitAmountFormatted;
    }

    public String getDeductionAmountFormatted() {
        if (deductionAmountFormatted == null && deductionAmount != null) {
            return VmFormatUtils.formatVndSymbol(deductionAmount);
        }
        return deductionAmountFormatted;
    }

    public String getLaborCostFormatted() {
        if (laborCostFormatted == null && laborCost != null) {
            return VmFormatUtils.formatVndSymbol(laborCost);
        }
        return laborCostFormatted;
    }

    public String getOtherCostFormatted() {
        if (otherCostFormatted == null && otherCost != null) {
            return VmFormatUtils.formatVndSymbol(otherCost);
        }
        return otherCostFormatted;
    }

    public String getCreatedAtFormatted() {
        if (createdAtFormatted == null && createdAt != null) {
            try {
                return VmFormatUtils.formatDatetime(java.time.OffsetDateTime.parse(createdAt));
            } catch (Exception e) {
                return createdAt;
            }
        }
        return createdAtFormatted;
    }

    public String getUpdatedAtFormatted() {
        if (updatedAtFormatted == null && updatedAt != null) {
            try {
                return VmFormatUtils.formatDatetime(java.time.OffsetDateTime.parse(updatedAt));
            } catch (Exception e) {
                return updatedAt;
            }
        }
        return updatedAtFormatted;
    }
}
