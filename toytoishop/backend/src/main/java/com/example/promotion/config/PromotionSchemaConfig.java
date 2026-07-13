package com.example.promotion.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Startup schema guard for legacy databases where Flyway is disabled.
 * Ensures promotion columns required by JPA mappings are present.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class PromotionSchemaConfig {

    private final JdbcTemplate jdbcTemplate;

    @Bean
    public CommandLineRunner ensurePromotionSchemaCommand() {
        return args -> ensurePromotionSchema();
    }

    private void ensurePromotionSchema() {
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS code VARCHAR(50)");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS type VARCHAR(30) NOT NULL DEFAULT 'PERCENT'");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS max_usage INTEGER");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS current_usage INTEGER");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS min_order_amount DECIMAL(15,2)");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS max_discount_amount DECIMAL(15,2)");
        executeSafely("ALTER TABLE promotion ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE");

        executeSafely("UPDATE promotion SET current_usage = 0 WHERE current_usage IS NULL");
        executeSafely("ALTER TABLE promotion ALTER COLUMN current_usage SET DEFAULT 0");
        executeSafely("ALTER TABLE promotion ALTER COLUMN current_usage SET NOT NULL");

        executeSafely("CREATE UNIQUE INDEX IF NOT EXISTS uq_promotion_code_upper ON promotion (UPPER(code))");
    }

    private void executeSafely(String sql) {
        try {
            jdbcTemplate.execute(sql);
        } catch (Exception ex) {
            log.warn("Promotion schema patch skipped for SQL [{}]: {}", sql, ex.getMessage());
        }
    }
}