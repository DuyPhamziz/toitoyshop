package com.example.promotion.service;

import com.example.promotion.dto.ProductPromotionResponse;
import com.example.promotion.dto.PromotionDetailResponse;
import com.example.promotion.dto.PromotionListResponse;
import com.example.promotion.dto.PublicPromotionResponse;
import com.example.promotion.dto.UpsertPromotionRequest;
import com.example.promotion.dto.VoucherValidationRequest;

import java.util.List;
import java.util.Map;

public interface PromotionService {

    List<PromotionListResponse> getPromotions();

    PromotionDetailResponse getPromotion(String promotionId);

    PromotionDetailResponse createPromotion(UpsertPromotionRequest request);

    PromotionDetailResponse updatePromotion(String promotionId, UpsertPromotionRequest request);

    PromotionDetailResponse updatePromotionStatus(String promotionId, boolean isActive);

    /** Public promotions for /promotions page — only is_public=true + currently active */
    List<PublicPromotionResponse> getPublicPromotions();

    /** Validate a voucher code and return discount info; throws BusinessException on failure */
    Map<String, Object> validateVoucher(VoucherValidationRequest request, String userId);

    /** Increment usage count after order is confirmed */
    void incrementUsage(String promotionCode);

    /** All promotions targeting a specific product (all statuses including expired/inactive) */
    List<ProductPromotionResponse> getPromotionsForProduct(String productId);
}
