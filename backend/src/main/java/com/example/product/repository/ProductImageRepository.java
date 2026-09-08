package com.example.product.repository;

import com.example.product.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductImageRepository extends JpaRepository<ProductImage, UUID> {

    Optional<ProductImage> findFirstByVariantIdOrderByIdAsc(UUID variantId);

    List<ProductImage> findByVariantIdOrderByIsMainDescCreatedAtAsc(UUID variantId);

    void deleteByVariantId(UUID variantId);

    /**
     * Batch: lấy tất cả ảnh cho nhiều variantIds, đã sort theo isMain DESC.
     * Dùng để hydrate imageUrls cho nhiều VariantResponse trong 1 query (N+1 elimination).
     */
    @Query("SELECT pi FROM ProductImage pi WHERE pi.variant.id IN :variantIds ORDER BY pi.isMain DESC, pi.createdAt ASC")
    List<ProductImage> findByVariantIdsOrderByIsMainDescCreatedAtAsc(@Param("variantIds") List<UUID> variantIds);

    @Query("SELECT pi FROM ProductImage pi WHERE pi.variant.product.id = :productId ORDER BY pi.isMain DESC, pi.createdAt ASC")
    List<ProductImage> findByProductIdOrderByIsMainDescCreatedAtAsc(@Param("productId") UUID productId);

    @Query("""
            select count(pi) > 0
            from ProductImage pi
            where pi.variant.product.id = :productId
                and pi.url is not null
                and trim(pi.url) <> ''
            """)
    boolean existsNonBlankImageByProductId(@Param("productId") UUID productId);
}
