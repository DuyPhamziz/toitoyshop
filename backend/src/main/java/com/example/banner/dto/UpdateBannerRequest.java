package com.example.banner.dto;

import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateBannerRequest {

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

    @Min(value = 0, message = "Priority must be greater than or equal to 0")
    private Integer priority;

    private String status;
}
