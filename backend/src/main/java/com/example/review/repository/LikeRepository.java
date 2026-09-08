package com.example.review.repository;

import com.example.review.entity.Like;
import com.example.review.entity.LikeId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface LikeRepository extends JpaRepository<Like, LikeId> {

    long countByProductId(UUID productId);

    List<Like> findByUserId(UUID userId);

    @Query("""
            SELECT l.product.id, COUNT(l.id)
            FROM Like l
            GROUP BY l.product.id
            ORDER BY COUNT(l.id) DESC
            """)
    List<Object[]> findTopLikedProductStats(Pageable pageable);
}
