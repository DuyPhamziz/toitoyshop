package com.example.review.repository;

import com.example.review.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findByProductIdOrderByCreatedAtDesc(UUID productId);
    List<Review> findByProductIdAndReviewTypeOrderByCreatedAtDesc(UUID productId, String reviewType);
    List<Review> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<Review> findByUserIdAndReviewTypeOrderByCreatedAtDesc(UUID userId, String reviewType);
    Page<Review> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Review> findByReviewTypeOrderByCreatedAtDesc(String reviewType, Pageable pageable);
    Page<Review> findByIsReadByStaffFalseOrderByCreatedAtDesc(Pageable pageable);
    Page<Review> findByReviewTypeAndIsReadByStaffFalseOrderByCreatedAtDesc(String reviewType, Pageable pageable);

    long countByProductId(UUID productId);
    long countByIsReadByStaffFalse();
    long countByReviewTypeAndIsReadByStaffFalse(String reviewType);

    /** Count by user+product (any type). */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.user.id = :userId AND r.product.id = :productId")
    long countByUserIdAndProductId(@Param("userId") UUID userId, @Param("productId") UUID productId);

    /** Count only RATING entries by user+product (purchase-verified). */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.user.id = :userId AND r.product.id = :productId AND r.reviewType = 'RATING'")
    long countRatingByUserIdAndProductId(@Param("userId") UUID userId, @Param("productId") UUID productId);

    /** Count only COMMENT entries by user+product. */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.user.id = :userId AND r.product.id = :productId AND r.reviewType = 'COMMENT'")
    long countCommentByUserIdAndProductId(@Param("userId") UUID userId, @Param("productId") UUID productId);

    /** Average rating for a product (only RATING type). */
    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Review r WHERE r.product.id = :productId AND r.reviewType = 'RATING'")
    Double getAverageRatingByProductId(@Param("productId") UUID productId);

    /** Count ratings for a product (only RATING type). */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.product.id = :productId AND r.reviewType = 'RATING'")
    long countRatingsByProductId(@Param("productId") UUID productId);

    /** Top rated products (only RATING type). */
    @Query("""
            SELECT r.product.id, AVG(r.rating), COUNT(r.id)
            FROM Review r
            WHERE r.reviewType = 'RATING'
            GROUP BY r.product.id
            ORDER BY AVG(r.rating) DESC, COUNT(r.id) DESC
            """)
    List<Object[]> findTopRatedProductStats(Pageable pageable);
}
