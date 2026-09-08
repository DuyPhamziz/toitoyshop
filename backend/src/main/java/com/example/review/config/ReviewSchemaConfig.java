package com.example.review.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Startup schema guard for review/comment table in environments where Flyway is disabled.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class ReviewSchemaConfig {

    private final JdbcTemplate jdbcTemplate;

    @Bean
    public CommandLineRunner ensureReviewSchemaCommand() {
        return args -> ensureReviewSchema();
    }

    private void ensureReviewSchema() {
        // Only run schema patches if the review_type column doesn't exist yet.
        // This guards against re-running on a schema already set up by V25.
        if (!columnExists("comment", "review_type")) {
            executeSafely("ALTER TABLE comment ADD COLUMN review_type VARCHAR(20) DEFAULT 'COMMENT'");
            executeSafely("UPDATE comment SET review_type = 'COMMENT' WHERE review_type IS NULL");
            executeSafely("ALTER TABLE comment ALTER COLUMN review_type SET NOT NULL");
            executeSafely("ALTER TABLE comment ALTER COLUMN review_type SET DEFAULT 'COMMENT'");
        }

        executeSafely("ALTER TABLE comment ADD COLUMN IF NOT EXISTS rating INTEGER");
        executeSafely("ALTER TABLE comment ADD COLUMN IF NOT EXISTS is_read_by_staff BOOLEAN NOT NULL DEFAULT FALSE");
        executeSafely("ALTER TABLE comment ADD COLUMN IF NOT EXISTS staff_reply TEXT");
        executeSafely("ALTER TABLE comment ADD COLUMN IF NOT EXISTS staff_replied_at TIMESTAMPTZ");
        executeSafely("ALTER TABLE comment ADD COLUMN IF NOT EXISTS staff_replied_by VARCHAR(150)");

        executeSafely("UPDATE comment SET rating = 5 WHERE rating IS NULL");
        executeSafely("ALTER TABLE comment ALTER COLUMN rating SET DEFAULT 5");
        executeSafely("ALTER TABLE comment ALTER COLUMN rating SET NOT NULL");

        executeSafely("UPDATE comment SET is_read_by_staff = FALSE WHERE is_read_by_staff IS NULL");
    }

    /**
     * Check if a column exists in a given table using a single-result query.
     */
    private boolean columnExists(String tableName, String columnName) {
        String sql = """
            SELECT 1 FROM information_schema.columns
            WHERE table_name = ? AND column_name = ?
            LIMIT 1
            """;
        try {
            return jdbcTemplate.queryForList(sql, tableName, columnName).size() > 0;
        } catch (Exception ex) {
            log.warn("Could not check column existence for {}.{}: {}", tableName, columnName, ex.getMessage());
            return true; // assume it exists on error to avoid double-adding
        }
    }

    private void executeSafely(String sql) {
        try {
            jdbcTemplate.execute(sql);
        } catch (Exception ex) {
            log.warn("Review schema patch skipped for SQL [{}]: {}", sql, ex.getMessage());
        }
    }
}
