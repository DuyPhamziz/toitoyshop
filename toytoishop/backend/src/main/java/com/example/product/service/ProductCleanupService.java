package com.example.product.service;

import com.example.inventory.service.InventoryStockService;
import com.example.order.repository.OrderItemRepository;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductCleanupService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;
    private final OrderItemRepository orderItemRepository;
    private final InventoryStockService inventoryStockService;

    @Transactional
    public Map<String, Object> cleanupUnsoldProducts(boolean execute, boolean onlyWithoutImages, int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 2000));

        List<Product> allProducts = productRepository.findAll().stream()
                .filter(product -> product.getDeletedAt() == null)
                .sorted(Comparator.comparing(Product::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();

        List<ProductCandidate> candidates = new ArrayList<>();
        for (Product product : allProducts) {
            if (candidates.size() >= safeLimit) {
                break;
            }

            if (orderItemRepository.existsByProductId(product.getId())) {
                continue;
            }

            boolean hasImage = productImageRepository.existsNonBlankImageByProductId(product.getId());
            if (onlyWithoutImages && hasImage) {
                continue;
            }

            int variantCount = productVariantRepository.findByProductId(product.getId()).size();
            candidates.add(new ProductCandidate(product, hasImage, variantCount));
        }

        int deletedCount = 0;
        if (execute) {
            for (ProductCandidate candidate : candidates) {
                softDeleteProduct(candidate.product());
                deletedCount++;
            }
        }

        List<Map<String, Object>> preview = candidates.stream()
                .limit(100)
                .map(candidate -> {
                    Product product = candidate.product();
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("productId", product.getId());
                    row.put("name", product.getName());
                    row.put("hasImage", candidate.hasImage());
                    row.put("variantCount", candidate.variantCount());
                    row.put("createdAt", product.getCreatedAt());
                    return row;
                })
                .toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("execute", execute);
        result.put("onlyWithoutImages", onlyWithoutImages);
        result.put("limit", safeLimit);
        result.put("matchedCandidates", candidates.size());
        result.put("deletedCount", deletedCount);
        result.put("preview", preview);
        return result;
    }

    private void softDeleteProduct(Product product) {
        OffsetDateTime now = OffsetDateTime.now();
        product.setIsActive(false);
        product.setDeletedAt(now);
        productRepository.save(product);

        List<ProductVariant> variants = productVariantRepository.findByProductId(product.getId());
        for (ProductVariant variant : variants) {
            inventoryStockService.setStock(variant.getId(), 0);
            variant.setIsActive(false);
            variant.setDeletedAt(now);
            productVariantRepository.save(variant);
        }
    }

    private record ProductCandidate(Product product, boolean hasImage, int variantCount) {
    }
}
