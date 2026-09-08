package com.example.promotion.repository;

import com.example.promotion.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PromotionRepository extends JpaRepository<Promotion, UUID> {

    List<Promotion> findAllByOrderByStartTimeDesc();

    Optional<Promotion> findByCodeIgnoreCase(String code);

    @org.springframework.data.jpa.repository.Query("SELECT p FROM Promotion p WHERE p.isPublic = true AND p.isActive = true ORDER BY p.startTime DESC")
    List<Promotion> findActivePublicPromotions(@org.springframework.data.repository.query.Param("now") LocalDateTime now);

    @org.springframework.data.jpa.repository.Query("SELECT p FROM Promotion p WHERE p.isActive = true AND p.startTime <= :now AND p.endTime >= :now ORDER BY p.startTime DESC")
    List<Promotion> findActivePromotionsLegacy(@org.springframework.data.repository.query.Param("now") LocalDateTime now);
}
