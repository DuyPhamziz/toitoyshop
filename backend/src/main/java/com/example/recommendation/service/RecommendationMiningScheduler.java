package com.example.recommendation.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Scheduled trigger for recommendation mining.
 *
 * Always delegates to {@link RecommendationMiningCoordinator} so the selected
 * algorithm mode (PAIR_COUNTING / FP_GROWTH / COMPARISON) is respected.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class RecommendationMiningScheduler {

    private final RecommendationMiningCoordinator recommendationMiningCoordinator;

    @Scheduled(cron = "${app.recommendation.schedule.cron:0 0 2 * * ?}")
    public void scheduledMining() {
        try {
            log.info("[RecommendationScheduler] Starting scheduled mining run");
            int generated = recommendationMiningCoordinator.runMining();
            log.info("[RecommendationScheduler] Scheduled mining complete. Generated {} rules", generated);
        } catch (Exception ex) {
            log.warn("[RecommendationScheduler] Scheduled mining failed: {}", ex.getMessage());
        }
    }
}
