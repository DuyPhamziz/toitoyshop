package com.example.banner.repository;

import com.example.banner.entity.Banner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface BannerRepository extends JpaRepository<Banner, UUID> {
    List<Banner> findByStatusIgnoreCaseOrderByPriorityDescCreatedAtDesc(String status);

    // Banners with a schedule that is currently valid
    List<Banner> findByStatusIgnoreCaseAndStartTimeBeforeAndEndTimeAfterOrderByPriorityDescCreatedAtDesc(
            String status,
            OffsetDateTime nowForStart,
            OffsetDateTime nowForEnd
    );

    // Banners without any schedule (always active)
    List<Banner> findByStatusIgnoreCaseAndStartTimeIsNullAndEndTimeIsNullOrderByPriorityDescCreatedAtDesc(String status);

    // Banners where schedule has already ended (endTime < now) — filtered out in service
    List<Banner> findByStatusIgnoreCaseAndStartTimeBeforeAndEndTimeBeforeOrderByPriorityDescCreatedAtDesc(
            String status,
            OffsetDateTime nowForStart,
            OffsetDateTime nowForEnd
    );

    // Banners where schedule has not started yet (startTime > now) — filtered out in service
    List<Banner> findByStatusIgnoreCaseAndStartTimeAfterOrderByPriorityDescCreatedAtDesc(String status, OffsetDateTime now);

    /**
     * Single query that covers ALL active banners:
     * - status = 'active'
     * - AND (startTime IS NULL OR startTime <= now)
     * - AND (endTime IS NULL OR endTime >= now)
     * Sorted by priority desc, createdAt desc.
     */
    @Query("""
        SELECT b FROM Banner b
        WHERE LOWER(b.status) = 'active'
          AND (b.startTime IS NULL OR b.startTime <= :now)
          AND (b.endTime IS NULL OR b.endTime >= :now)
        ORDER BY COALESCE(b.priority, 0) DESC, b.createdAt DESC
        """)
    List<Banner> findAllActiveBanners(@Param("now") OffsetDateTime now);

    /**
     * Find the maximum priority value for banners of a given position.
     * Returns 0 if no banners exist for that position.
     */
    @Query("SELECT COALESCE(MAX(b.priority), 0) FROM Banner b WHERE b.position = :position")
    int findMaxPriorityByPosition(@Param("position") String position);
}
