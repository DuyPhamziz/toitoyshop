package com.example.notification.entity;

import com.example.auth.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "noti_id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "u_id", nullable = false)
    private User user;

    @Column(name = "noti_title", length = 255)
    private String title;

    @Column(name = "noti_content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "noti_type", length = 50)
    private String type;

    @Column(name = "noti_is_read")
    private Boolean isRead;

    @Column(name = "reference_id")
    private UUID referenceId;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
        if (isRead == null) {
            isRead = false;
        }
    }
}
