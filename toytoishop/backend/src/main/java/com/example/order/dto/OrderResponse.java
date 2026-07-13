package com.example.order.dto;

import com.example.common.util.VmFormatUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Order response DTO — đã format tiền tệ VND và ngày giờ Việt Nam.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {

    private UUID id;

    private String userId;

    private String createdAt;     // raw ISO string từ entity
    private String updatedAt;     // raw ISO string từ entity

    private BigDecimal totalAmount;
    private String status;

    private String shippingAddress;
    private String shippingPhone;

    private String paymentMethod;

    private String notes;

    private BigDecimal shippingFee;
    private String voucherCode;
    private BigDecimal discountAmount;

    private List<OrderItemResponse> items;

    // ─── Formatted fields — dùng ở frontend ─────────────────────────────────

    /** Tổng tiền đã format. VD: "150.000 ₫" */
    private String totalAmountFormatted;

    /** Phí vận chuyển đã format. VD: "30.000 ₫" */
    private String shippingFeeFormatted;

    /** Giảm giá đã format. VD: "10.000 ₫" */
    private String discountAmountFormatted;

    /** Ngày tạo đơn: dd/MM/yyyy HH:mm:ss */
    private String createdAtFormatted;

    /** Ngày cập nhật: dd/MM/yyyy HH:mm:ss */
    private String updatedAtFormatted;

    // ─── Lazy getters ──────────────────────────────────────────────────────────

    public String getTotalAmountFormatted() {
        if (totalAmountFormatted == null && totalAmount != null) {
            return VmFormatUtils.formatVndSymbol(totalAmount);
        }
        return totalAmountFormatted;
    }

    public String getShippingFeeFormatted() {
        if (shippingFeeFormatted == null && shippingFee != null) {
            return VmFormatUtils.formatVndSymbol(shippingFee);
        }
        return shippingFeeFormatted;
    }

    public String getDiscountAmountFormatted() {
        if (discountAmountFormatted == null && discountAmount != null) {
            return VmFormatUtils.formatVndSymbol(discountAmount);
        }
        return discountAmountFormatted;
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
