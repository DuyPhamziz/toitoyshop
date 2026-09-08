package com.example.banner.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateBannerRequest {

    @NotBlank(message = "Banner title is required")
    private String title;

    private String subtitle;

    private String description;

    @NotBlank(message = "Image URL is required")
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
