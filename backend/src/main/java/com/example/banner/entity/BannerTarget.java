package com.example.banner.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Entity
@Table(name = "banner_targets")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BannerTarget {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "bt_id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "b_id", nullable = false)
    private Banner banner;

    @Column(name = "target_type", length = 20)
    private String targetType;

    @Column(name = "target_id")
    private UUID targetId;
}
