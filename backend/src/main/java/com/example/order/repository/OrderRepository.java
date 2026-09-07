package com.example.order.repository;

import com.example.order.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {
    List<Order> findByUserId(UUID userId);
    Page<Order> findByUserId(UUID userId, Pageable pageable);
  Page<Order> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
  Page<Order> findByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, String status, Pageable pageable);
    List<Order> findByStatus(String status);
    Page<Order> findByStatus(String status, Pageable pageable);
  Page<Order> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
  Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Order> findByUserEmailOrderByCreatedAtDesc(String email, Pageable pageable);

    /** Check whether a user has any orders at all (used for user-delete guard). */
    boolean existsByUserId(UUID userId);

    /**
     * Check whether a user has any order with a given status.
     * Used for review purchase verification.
     */
    boolean existsByUserIdAndStatusIn(UUID userId, Collection<String> statuses);

    /**
     * Check whether any order contains a product (via its variants).
     */
    @Query("""
        select case when count(item) > 0 then true else false end
        from OrderItem item
        join item.variant v
        join item.order o
        where v.product.id = :productId
          and o.user.id = :userId
          and o.status in :statuses
        """)
    boolean hasUserPurchasedProduct(
            @Param("userId") UUID userId,
            @Param("productId") UUID productId,
            @Param("statuses") Collection<String> statuses
    );
}
