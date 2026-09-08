package com.example.recommendation.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.recommendation.entity.ProductRecommendation;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRecommendationRepository extends JpaRepository<ProductRecommendation, UUID> {

    interface RecommendationBySourceLite {
        UUID getProductId();
        UUID getRecommendedProductId();
        Double getConfidence();
    }

    interface RecommendationLite {
        UUID getRecommendedProductId();
        Double getConfidence();
    }

    List<ProductRecommendation> findTop4ByProductIdOrderByConfidenceDesc(UUID productId);

    @Query(
        value = """
            SELECT pr.recommended_product_id AS recommendedProductId,
                   pr.confidence AS confidence
            FROM product_recommendation pr
            WHERE pr.product_id = :productId
            ORDER BY pr.confidence DESC
            """,
        nativeQuery = true
    )
    List<RecommendationLite> findRecommendationsLiteByProductId(
        @Param("productId") UUID productId,
        Pageable pageable
    );

    @Query(
        value = """
            SELECT pr.recommended_product_id AS recommendedProductId,
                   MAX(pr.confidence) AS confidence
            FROM product_recommendation pr
            GROUP BY pr.recommended_product_id
            ORDER BY MAX(pr.confidence) DESC
            """,
        nativeQuery = true
    )
    List<RecommendationLite> findHomeRecommendationsLite(Pageable pageable);

    List<ProductRecommendation> findTopByProductIdOrderByConfidenceDesc(UUID productId);

    List<ProductRecommendation> findByProductId(UUID productId);

    List<ProductRecommendation> findByProductIdInOrderByConfidenceDesc(List<UUID> productIds);

    @Query("SELECT pr FROM ProductRecommendation pr WHERE pr.productId IN :productIds ORDER BY pr.confidence DESC")
    List<ProductRecommendation> findByProductIdIn(@Param("productIds") List<UUID> productIds);

    @Query(
        value = """
            SELECT pr.product_id AS productId,
                   pr.recommended_product_id AS recommendedProductId,
                   pr.confidence AS confidence
            FROM product_recommendation pr
            WHERE pr.product_id IN (:productIds)
            ORDER BY pr.product_id, pr.confidence DESC
            """,
        nativeQuery = true
    )
    List<RecommendationBySourceLite> findRecommendationsLiteByProductIds(@Param("productIds") List<UUID> productIds);

    // --- Admin rule management ---

    Page<ProductRecommendation> findBySourceOrderByConfidenceDesc(String source, Pageable pageable);

    @Query(
        value = """
            SELECT pr.*
            FROM product_recommendation pr
            JOIN product p_src ON p_src.product_id = pr.product_id
            JOIN product p_rec ON p_rec.product_id = pr.recommended_product_id
            WHERE (:source IS NULL OR :source = '' OR pr.source = :source)
              AND (
                    LOWER(COALESCE(p_src.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                 OR LOWER(COALESCE(p_rec.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
              )
            ORDER BY pr.confidence DESC
            """,
        countQuery = """
            SELECT COUNT(*)
            FROM product_recommendation pr
            JOIN product p_src ON p_src.product_id = pr.product_id
            JOIN product p_rec ON p_rec.product_id = pr.recommended_product_id
            WHERE (:source IS NULL OR :source = '' OR pr.source = :source)
              AND (
                    LOWER(COALESCE(p_src.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                 OR LOWER(COALESCE(p_rec.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
              )
            """,
        nativeQuery = true
    )
    Page<ProductRecommendation> searchBySourceAndProductName(
        @Param("source") String source,
        @Param("keyword") String keyword,
        Pageable pageable
    );

    @Query("SELECT pr FROM ProductRecommendation pr ORDER BY pr.confidence DESC")
    Page<ProductRecommendation> findAllPaged(Pageable pageable);

    long countBySource(String source);

    long countByConfidenceGreaterThanEqual(double confidence);

    long countByConfidenceBetween(double min, double max);

    Optional<ProductRecommendation> findTopByOrderByCreatedAtDesc();
}

