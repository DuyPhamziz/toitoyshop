package com.example.recommendation.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "product_recommendation")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductRecommendation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Column(name = "recommended_product_id", nullable = false)
    private UUID recommendedProductId;

    private double confidence;

    /**
     * Lift metric: how much better this rule is vs random chance.
     * lift > 1 = positive correlation, lift < 1 = negative, lift = 1 = independent.
     */
    @Builder.Default
    private Double lift = 1.0;

    /**
     * Source of recommendation: ORDER (frequently bought together) or BEHAVIOR (frequently viewed together)
     */
    @Column(name = "source", length = 20)
    @Builder.Default
    private String source = "ORDER";

    @Column(name = "created_at", updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (lift == null) {
            lift = 1.0;
        }
    }

    @PostLoad
    protected void onLoad() {
        if (lift == null) {
            lift = 1.0;
        }
    }
}
