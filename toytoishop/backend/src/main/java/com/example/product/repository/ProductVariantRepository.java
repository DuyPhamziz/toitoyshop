package com.example.product.repository;

import com.example.product.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, UUID> {

    Optional<ProductVariant> findFirstByProductIdOrderByIdAsc(UUID productId);

    Optional<ProductVariant> findFirstByProductIdAndDeletedAtIsNullOrderByIdAsc(UUID productId);

    List<ProductVariant> findByProductId(UUID productId);

    List<ProductVariant> findByProductIdAndDeletedAtIsNullOrderByCreatedAtDesc(UUID productId);

    boolean existsBySkuIgnoreCaseAndDeletedAtIsNull(String sku);

    boolean existsBySkuIgnoreCaseAndDeletedAtIsNullAndIdNot(String sku, UUID id);

    /**
     * Batch: tìm variant đầu tiên (theo id) cho nhiều productIds.
     * Dùng để lấy imageUrls khi hydrate rules list với product images.
     */
    @org.springframework.data.jpa.repository.Query(
        "SELECT DISTINCT v.product.id, v.id " +
        "FROM ProductVariant v " +
        "WHERE v.product.id IN :productIds AND v.isActive = true AND v.deletedAt IS NULL " +
        "ORDER BY v.product.id, v.id ASC"
    )
    java.util.List<Object[]> findFirstActiveVariantIdsByProductIds(@org.springframework.data.repository.query.Param("productIds") java.util.List<java.util.UUID> productIds);
}