package com.example.promotion.repository;

import com.example.promotion.entity.PromotionProduct;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PromotionProductRepository extends JpaRepository<PromotionProduct, UUID> {

    List<PromotionProduct> findByPromotionId(UUID promotionId);

    List<PromotionProduct> findByProductId(UUID productId);

    void deleteByPromotionId(UUID promotionId);
}
