package com.example.promotion.controller;

import com.example.common.dto.ApiResponse;
import com.example.exception.BusinessException;
import com.example.promotion.dto.PromotionDetailResponse;
import com.example.promotion.dto.PromotionListResponse;
import com.example.promotion.dto.ProductPromotionResponse;
import com.example.promotion.dto.PromotionStatusRequest;
import com.example.promotion.dto.PublicPromotionResponse;
import com.example.promotion.dto.UpsertPromotionRequest;
import com.example.promotion.dto.VoucherValidationRequest;
import com.example.promotion.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    // ===== Staff/Admin endpoints =====

    @GetMapping
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<List<PromotionListResponse>>> getPromotions() {
        return ResponseEntity.ok(ApiResponse.success(promotionService.getPromotions()));
    }

    @GetMapping("/{promotionId}")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDetailResponse>> getPromotion(@PathVariable String promotionId) {
        return ResponseEntity.ok(ApiResponse.success(promotionService.getPromotion(promotionId)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDetailResponse>> createPromotion(
            @Valid @RequestBody UpsertPromotionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Promotion created", promotionService.createPromotion(request)));
    }

    @PutMapping("/{promotionId}")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDetailResponse>> updatePromotion(
            @PathVariable String promotionId,
            @Valid @RequestBody UpsertPromotionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Promotion updated", promotionService.updatePromotion(promotionId, request)));
    }

    @PatchMapping("/{promotionId}/status")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDetailResponse>> updateStatus(
            @PathVariable String promotionId,
            @Valid @RequestBody PromotionStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Promotion status updated",
                promotionService.updatePromotionStatus(promotionId, request.getIsActive())));
    }

    // ===== Public endpoints =====

    /** GET /api/promotions/public — list active public promotions for /promotions page */
    @GetMapping("/public")
    public ResponseEntity<ApiResponse<List<PublicPromotionResponse>>> getPublicPromotions() {
        return ResponseEntity.ok(ApiResponse.success(promotionService.getPublicPromotions()));
    }

    /** POST /api/promotions/validate — validate a voucher code before checkout */
    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validateVoucher(
            @Valid @RequestBody VoucherValidationRequest request) {
        try {
            Map<String, Object> result = promotionService.validateVoucher(request, null);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("[PromotionController] Unexpected error in validateVoucher: {}", e.getMessage(), e);
            throw new BusinessException("INVALID_REQUEST", "Loi xu ly voucher: " + e.getMessage());
        }
    }

    /** GET /api/promotions/product/:productId — all promotions for a product (all statuses) */
    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ProductPromotionResponse>>> getPromotionsForProduct(
            @PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(promotionService.getPromotionsForProduct(productId)));
    }
}
