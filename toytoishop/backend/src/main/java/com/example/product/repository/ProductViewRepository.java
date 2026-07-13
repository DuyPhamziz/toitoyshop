package com.example.product.repository;

import com.example.product.entity.ProductView;
import com.example.product.entity.ProductViewId;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductViewRepository extends JpaRepository<ProductView, ProductViewId> {

	@Query("SELECT pv FROM ProductView pv JOIN FETCH pv.product JOIN FETCH pv.user WHERE pv.user.id = :userId")
	List<ProductView> findByUserId(@Param("userId") UUID userId);

	@Query("SELECT pv FROM ProductView pv JOIN FETCH pv.product WHERE pv.product.id = :productId")
	List<ProductView> findByProductId(@Param("productId") UUID productId);

	@Query("SELECT pv.product.id, COUNT(pv) FROM ProductView pv WHERE pv.viewedAt >= :since GROUP BY pv.product.id ORDER BY COUNT(pv) DESC")
	List<Object[]> findTrendingProducts(@Param("since") java.time.LocalDateTime since);

	/**
	 * Paginated query for recommendation mining — avoids loading ALL rows into memory.
	 */
	@Query("SELECT pv FROM ProductView pv JOIN FETCH pv.product JOIN FETCH pv.user WHERE pv.viewedAt >= :since ORDER BY pv.viewedAt DESC")
	List<ProductView> findRecentViewsForMining(@Param("since") LocalDateTime since, Pageable pageable);

	/**
	 * Count for pagination loop.
	 */
	long countByViewedAtAfter(LocalDateTime since);
}
