package com.example.order.repository;

import com.example.order.entity.OrderItem;
import com.example.order.entity.OrderItemId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * Repository for OrderItem entity
 */
@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, OrderItemId> {
    @Query("select item from OrderItem item where item.order.id = :orderId")
    List<OrderItem> findByOrderId(@Param("orderId") UUID orderId);

    @Query("select count(item) > 0 from OrderItem item where item.variant.product.id = :productId")
    boolean existsByProductId(@Param("productId") UUID productId);

    @Query("select count(item) > 0 from OrderItem item where item.variant.id = :variantId")
    boolean existsByVariantId(@Param("variantId") UUID variantId);

        @Query("""
            select item.variant.product.id, sum(item.quantity)
            from OrderItem item
            where upper(coalesce(item.order.status, '')) in :successfulStatuses
            group by item.variant.product.id
            order by sum(item.quantity) desc
            """)
        List<Object[]> findTopSellingProductIdsByStatuses(
            @Param("successfulStatuses") Collection<String> successfulStatuses,
            Pageable pageable
        );
}
