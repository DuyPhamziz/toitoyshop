package com.example.product.entity;

import com.example.auth.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import java.time.LocalDateTime;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "product_view")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductView {
    @EmbeddedId
    private ProductViewId id;

    @MapsId("userId")
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @MapsId("productId")
    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "view_time", nullable = false, insertable = false, updatable = false)
    private LocalDateTime viewedAt;

    @Transient
    private String sessionId;

    @PrePersist
    protected void onCreate() {
        if (viewedAt == null) {
            viewedAt = LocalDateTime.now();
        }
        if (id == null && user != null && product != null) {
            id = new ProductViewId(user.getId(), product.getId(), viewedAt);
        }
    }
}
