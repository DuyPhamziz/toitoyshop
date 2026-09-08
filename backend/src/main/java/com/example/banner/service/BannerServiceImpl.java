package com.example.banner.service;

import com.example.banner.dto.BannerResponse;
import com.example.banner.dto.CreateBannerRequest;
import com.example.banner.dto.UpdateBannerRequest;
import com.example.banner.entity.Banner;
import com.example.banner.repository.BannerRepository;
import com.example.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class BannerServiceImpl implements BannerService {

    private final BannerRepository bannerRepository;

    @Override
    public BannerResponse createBanner(CreateBannerRequest request) {
        // Auto-calculate priority if not provided:
        // Priority = (highest priority for this position) + 1
        // So the newest banner always appears first within its position group
        Integer priority = request.getPriority();
        if (priority == null || priority <= 0) {
            priority = bannerRepository.findMaxPriorityByPosition(request.getPosition()) + 1;
            log.info("createBanner: auto-assigned priority={} for position={}", priority, request.getPosition());
        }

        log.info("createBanner: title={}, imageUrl={}, position={}, status={}, priority={}",
                request.getTitle(), request.getImageUrl(), request.getPosition(),
                normalizeStatus(request.getStatus()), priority);
        Banner banner = Banner.builder()
                .title(request.getTitle())
                .subtitle(request.getSubtitle())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .linkUrl(request.getLinkUrl())
                .ctaText(request.getCtaText())
                .ctaLink(request.getCtaLink())
                .position(request.getPosition())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .priority(priority)
                .status(normalizeStatus(request.getStatus()))
                .build();

        try {
            Banner saved = bannerRepository.save(banner);
            log.info("createBanner: saved with id={}, priority={}", saved.getId(), saved.getPriority());
            return mapToResponse(saved);
        } catch (Exception e) {
            log.error("createBanner: failed to save banner. title={}, error={}", request.getTitle(), e.getMessage(), e);
            throw e;
        }
    }

    @Override
    public BannerResponse updateBanner(String bannerId, UpdateBannerRequest request) {
        Banner banner = findBannerOrThrow(bannerId);

        if (request.getTitle() != null) {
            banner.setTitle(request.getTitle());
        }
        if (request.getSubtitle() != null) {
            banner.setSubtitle(request.getSubtitle());
        }
        if (request.getDescription() != null) {
            banner.setDescription(request.getDescription());
        }
        if (request.getImageUrl() != null) {
            banner.setImageUrl(request.getImageUrl());
        }
        if (request.getLinkUrl() != null) {
            banner.setLinkUrl(request.getLinkUrl());
        }
        if (request.getCtaText() != null) {
            banner.setCtaText(request.getCtaText());
        }
        if (request.getCtaLink() != null) {
            banner.setCtaLink(request.getCtaLink());
        }
        if (request.getPosition() != null) {
            banner.setPosition(request.getPosition());
        }
        if (request.getStartTime() != null) {
            banner.setStartTime(request.getStartTime());
        }
        if (request.getEndTime() != null) {
            banner.setEndTime(request.getEndTime());
        }
        if (request.getPriority() != null) {
            banner.setPriority(request.getPriority());
        }
        if (request.getStatus() != null) {
            banner.setStatus(normalizeStatus(request.getStatus()));
        }

        return mapToResponse(bannerRepository.save(banner));
    }

    @Override
    @Transactional(readOnly = true)
    public BannerResponse getBannerById(String bannerId) {
        return mapToResponse(findBannerOrThrow(bannerId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BannerResponse> getAllBanners() {
        return bannerRepository.findAll().stream()
                .filter(b -> !"deleted".equalsIgnoreCase(b.getStatus()))
                .sorted(Comparator.comparing(Banner::getPriority, Comparator.nullsFirst(Integer::compareTo)).reversed()
                        .thenComparing(Banner::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BannerResponse> getActiveBanners() {
        try {
            OffsetDateTime now = OffsetDateTime.now();
            List<Banner> banners = bannerRepository.findAllActiveBanners(now);
            log.info("getActiveBanners: fetched {} active banners", banners.size());
            return banners.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("getActiveBanners: single-query approach failed, falling back to dual-query. Error: {}", e.getMessage());
            OffsetDateTime now = OffsetDateTime.now();
            List<Banner> withSchedule = bannerRepository
                    .findByStatusIgnoreCaseAndStartTimeBeforeAndEndTimeAfterOrderByPriorityDescCreatedAtDesc(
                            "active", now, now);
            List<Banner> noSchedule = bannerRepository
                    .findByStatusIgnoreCaseAndStartTimeIsNullAndEndTimeIsNullOrderByPriorityDescCreatedAtDesc("active");
            List<Banner> merged = Stream.concat(withSchedule.stream(), noSchedule.stream())
                    .sorted(Comparator.comparing(Banner::getPriority, Comparator.nullsFirst(Integer::compareTo)).reversed()
                            .thenComparing(Banner::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                    .collect(Collectors.toList());
            log.info("getActiveBanners: fallback returned {} banners", merged.size());
            return merged.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }
    }

    @Override
    public void deleteBanner(String bannerId) {
        Banner banner = findBannerOrThrow(bannerId);
        bannerRepository.delete(banner);
    }

    private Banner findBannerOrThrow(String bannerId) {
        return bannerRepository.findById(UUID.fromString(bannerId))
                .orElseThrow(() -> new ResourceNotFoundException("Banner", "id", bannerId));
    }

    private BannerResponse mapToResponse(Banner banner) {
        String bannerIdStr = banner.getId().toString();
        return BannerResponse.builder()
                .id(bannerIdStr)
                .bannerId(bannerIdStr)
                .title(banner.getTitle())
                .subtitle(banner.getSubtitle())
                .description(banner.getDescription())
                .imageUrl(banner.getImageUrl())
                .linkUrl(banner.getLinkUrl())
                .ctaText(banner.getCtaText())
                .ctaLink(banner.getCtaLink())
                .position(banner.getPosition())
                .startTime(banner.getStartTime())
                .endTime(banner.getEndTime())
                .priority(banner.getPriority())
                .status(banner.getStatus())
                .createdAt(banner.getCreatedAt())
                .build();
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "draft";
        }
        return status.trim().toLowerCase();
    }
}
