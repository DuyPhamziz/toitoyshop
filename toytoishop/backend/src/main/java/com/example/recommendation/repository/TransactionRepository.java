package com.example.recommendation.repository;

import com.example.order.entity.OrderItem;
import com.example.order.entity.OrderItemId;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface TransactionRepository extends Repository<OrderItem, OrderItemId> {

    // Chỉ lấy các đơn ĐÃ THANH TOÁN hoặc ĐANG XỬ LÝ.
    // PENDING/PENDING_PAYMENT không dùng vì chưa chắc thanh toán thành công.
    @Query("""
        select oi.order.id, oi.variant.product.id
        from OrderItem oi
        where oi.order is not null
          and oi.variant is not null
          and oi.variant.product is not null
          and upper(oi.order.status) in ('PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED')
        order by oi.order.id
        """)
    List<Object[]> findAllTransactions();

    // Get transactions for a specific user — only confirmed/paid orders
    @Query("""
        select oi.order.id, oi.variant.product.id
        from OrderItem oi
        where oi.order is not null
          and oi.order.user.id = :userId
          and oi.variant is not null
          and oi.variant.product is not null
          and upper(oi.order.status) in ('PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED')
        """)
    List<Object[]> findByUserId(@Param("userId") UUID userId);
}
