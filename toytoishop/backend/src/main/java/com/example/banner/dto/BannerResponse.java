package com.example.banner.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BannerResponse {
    private String id;
    private String bannerId;
    private String title;
    private String subtitle;
    private String description;
    private String imageUrl;
    private String linkUrl;
    private String ctaText;
    private String ctaLink;
    private String position;
    private OffsetDateTime startTime;
    private OffsetDateTime endTime;
    private Integer priority;
    private String status;
    private OffsetDateTime createdAt;
}
