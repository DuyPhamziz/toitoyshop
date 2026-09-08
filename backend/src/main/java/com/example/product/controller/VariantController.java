package com.example.product.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.dto.ProductResponse;
import com.example.product.dto.UpsertVariantRequest;
import com.example.product.dto.UpdateVariantStockRequest;
import com.example.product.dto.VariantResponse;
import com.example.product.service.ProductVariantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/variants")
@RequiredArgsConstructor
public class VariantController {

    private final ProductVariantService productVariantService;

    @PatchMapping("/{variantId}/stock")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateVariantStock(
            @PathVariable String variantId,
            @Valid @RequestBody UpdateVariantStockRequest request) {
        ProductResponse response = productVariantService.updateVariantStock(variantId, request.getStockQuantity());
        return ResponseEntity.ok(ApiResponse.success("Variant stock updated successfully", response));
    }

    @PutMapping("/{variantId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<VariantResponse>> updateVariant(
            @PathVariable String variantId,
            @Valid @RequestBody UpsertVariantRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Variant updated successfully", productVariantService.updateVariant(variantId, request)));
    }

    @DeleteMapping("/{variantId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Void>> deleteVariant(@PathVariable String variantId) {
        productVariantService.deleteVariant(variantId);
        return ResponseEntity.ok(ApiResponse.success("Variant deleted successfully", null));
    }
}
