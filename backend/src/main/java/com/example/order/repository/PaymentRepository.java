package com.example.order.repository;

import com.example.order.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByTransactionRef(String transactionRef);

    Optional<Payment> findTopByOrder_IdOrderByCreatedAtDesc(UUID orderId);

    /** Get all payment transactions for a given order. */
    List<Payment> findByOrderId(UUID orderId);

    /** Check whether an order has at least one successful payment. */
    boolean existsByOrderIdAndStatusIgnoreCase(UUID orderId, String status);
}
