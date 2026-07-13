package com.example.cart.repository;

import com.example.cart.entity.CartItem;
import com.example.cart.entity.CartItemId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartItemRepository extends JpaRepository<CartItem, CartItemId> {

    @Query("SELECT ci FROM CartItem ci " +
            "JOIN FETCH ci.variant v " +
            "JOIN FETCH v.product p " +
            "LEFT JOIN FETCH ci.cart c " +
            "WHERE c.id = :cartId")
    List<CartItem> findDetailedByCartId(@Param("cartId") UUID cartId);

    Optional<CartItem> findByCartIdAndVariantId(UUID cartId, UUID variantId);

    void deleteByCartId(UUID cartId);
}
