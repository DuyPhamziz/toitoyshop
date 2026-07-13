package com.example.promotion.entity;

import com.example.product.entity.Product;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Entity
@Table(name = "promotion_products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromotionProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "pp_id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promo_id", nullable = false)
    private Promotion promotion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "p_id", nullable = false)
    private Product product;
}
