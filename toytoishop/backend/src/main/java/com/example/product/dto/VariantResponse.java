package com.example.product.dto;

import com.example.common.util.VmFormatUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VariantResponse {
    private String id;
    private String productId;
    private String sku;
    private String color;
    private String size;
    private String version;
    private BigDecimal price;          // gốc, giữ nguyên cho tính toán
    private BigDecimal salePrice;      // gốc, giữ nguyên cho tính toán
    private Integer stockQuantity;
    private Boolean isActive;
    private String imageUrl;
    private List<String> imageUrls;
    private String createdAt;          // "dd/MM/yyyy HH:mm:ss" Việt Nam

    // ─── Formatted fields — dùng ở frontend ────────────────────────────────────

    /** Giá gốc đã format VND. VD: "150.000 ₫" */
    private String priceFormatted;

    /** Giá khuyến mãi đã format VND. VD: "120.000 ₫" */
    private String salePriceFormatted;

    /** Giá hiện tại (dùng salePrice nếu có, không thì dùng price) đã format. */
    private String currentPriceFormatted;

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
            BigDecimal current = salePrice != null ? salePrice : price;
            return current != null ? VmFormatUtils.formatVndSymbol(current) : null;
        }
        return currentPriceFormatted;
    }
}
