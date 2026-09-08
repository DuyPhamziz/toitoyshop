package com.example.product.repository;

import com.example.product.entity.ProductCost;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ProductCostRepository extends JpaRepository<ProductCost, UUID> {

    Optional<ProductCost> findTopByVariantIdOrderByCreatedAtDescIdDesc(UUID variantId);
}