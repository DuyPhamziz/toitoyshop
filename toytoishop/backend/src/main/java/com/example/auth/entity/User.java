package com.example.auth.entity;

import com.example.order.entity.Order;
import com.example.product.entity.ProductView;
import com.example.review.entity.Like;
import com.example.review.entity.Review;
import com.example.user.entity.UserAddress;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "user_id")
    private UUID id;

    @Column(name = "username", length = 100)
    private String username;

    @Column(name = "email", unique = true, length = 150)
    private String email;

    @Column(name = "password", length = 255)
    private String password;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id")
    private Role role;

    @Transient
    private UUID roleId;
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private java.time.OffsetDateTime createdAt;

    @Transient
    private String firstName;

    @Transient
    private String lastName;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "avt", columnDefinition = "TEXT")
    private String avatar;

    @Transient
    @Builder.Default
    private Boolean deleted = false;

    @OneToMany(mappedBy = "user")
    @Builder.Default
    private List<UserAddress> addresses = new ArrayList<>();

    @OneToMany(mappedBy = "user")
    @Builder.Default
    private List<Order> orders = new ArrayList<>();

    @OneToMany(mappedBy = "user")
    @Builder.Default
    private List<Review> comments = new ArrayList<>();

    @OneToMany(mappedBy = "user")
    @Builder.Default
    private List<ProductView> productViews = new ArrayList<>();

    @OneToMany(mappedBy = "user")
    @Builder.Default
    private List<Like> likes = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        if (isActive == null) {
            isActive = true;
        }
        if (createdAt == null) {
            createdAt = java.time.OffsetDateTime.now();
        }
        if (firstName == null || firstName.isBlank()) {
            firstName = username;
        }
        if (lastName == null || lastName.isBlank()) {
            lastName = "User";
        }
    }
}
