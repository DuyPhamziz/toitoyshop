package com.example.review.entity;

import com.example.auth.entity.User;
import com.example.product.entity.Product;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "comment")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "comment_id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "rating", nullable = false)
    @Builder.Default
    private Integer rating = 5;

    @Column(name = "review_type", length = 20, nullable = false)
    @Builder.Default
    private String reviewType = "COMMENT";

    @Column(name = "content", columnDefinition = "TEXT")
    private String comment;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @Column(name = "is_read_by_staff", nullable = false)
    @Builder.Default
    private Boolean isReadByStaff = false;

    @Column(name = "staff_reply", columnDefinition = "TEXT")
    private String staffReply;

    @Column(name = "staff_replied_at")
    private OffsetDateTime staffRepliedAt;

    @Column(name = "staff_replied_by", length = 150)
    private String staffRepliedBy;

    @Transient
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
        if (rating == null) {
            rating = 5;
        }
        if (isReadByStaff == null) {
            isReadByStaff = false;
        }
        if (reviewType == null) {
            reviewType = "COMMENT";
        }
    }
}
