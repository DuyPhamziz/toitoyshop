package com.example.product.service;

import com.example.product.dto.UpsertVariantRequest;
import com.example.product.dto.VariantResponse;
import com.example.product.dto.ProductResponse;

import java.util.List;

public interface ProductVariantService {
    ProductResponse updateVariantStock(String variantId, Integer stockQuantity);
    List<VariantResponse> getVariantsByProductId(String productId);
    List<VariantResponse> getPublicVariantsByProductId(String productId);
    VariantResponse createVariant(String productId, UpsertVariantRequest request);
    VariantResponse updateVariant(String variantId, UpsertVariantRequest request);
    void deleteVariant(String variantId);
}
