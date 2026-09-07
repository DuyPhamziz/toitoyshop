package com.example.banner.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "banners")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Banner {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "b_id")
    private UUID id;

    @Column(name = "b_title", length = 150)
    private String title;

    @Column(name = "b_subtitle", length = 100)
    private String subtitle;

    @Column(name = "b_description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "b_image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "b_link_url", columnDefinition = "TEXT")
    private String linkUrl;

    @Column(name = "b_cta_text", length = 50)
    private String ctaText;

    @Column(name = "b_cta_link", columnDefinition = "TEXT")
    private String ctaLink;

    @Column(name = "b_position", length = 50)
    private String position;

    @Column(name = "b_start_time")
    private OffsetDateTime startTime;

    @Column(name = "b_end_time")
    private OffsetDateTime endTime;

    @Column(name = "b_priority")
    private Integer priority;

    @Column(name = "b_status", length = 20)
    private String status;

    @Column(name = "b_created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
        if (status == null) {
            status = "active";
        }
        if (priority == null) {
            priority = 0;
        }
    }
}
