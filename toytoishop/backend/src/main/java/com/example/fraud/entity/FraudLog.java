package com.example.fraud.entity;

import com.example.auth.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "fraud_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FraudLog {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "f_id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "u_id")
    private User user;

    @Column(name = "f_type", length = 50)
    private String type;

    @Column(name = "f_score")
    private Float score;

    @Column(name = "f_description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "f_created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }
}
