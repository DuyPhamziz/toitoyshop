package com.example.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Removes deprecated chatbot/RAG database artifacts on startup.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class AiFeatureCleanupConfig {

    private final JdbcTemplate jdbcTemplate;

    @Bean
    public CommandLineRunner cleanupAiArtifactsCommand() {
        return args -> cleanup();
    }

    private void cleanup() {
        executeSafely("DROP TABLE IF EXISTS message_chatbot CASCADE");
        executeSafely("DROP TABLE IF EXISTS document_chunks CASCADE");
        executeSafely("DROP INDEX IF EXISTS idx_document_chunks_embedding");
        executeSafely("DROP INDEX IF EXISTS idx_document_chunks_source");
        executeSafely("DROP INDEX IF EXISTS idx_document_chunks_created");
        executeSafely("DROP SEQUENCE IF EXISTS document_chunks_dc_id_seq CASCADE");
        executeSafely("DROP FUNCTION IF EXISTS rebuild_embeddings_index() CASCADE");
        executeSafely("DROP EXTENSION IF EXISTS vector");
    }

    private void executeSafely(String sql) {
        try {
            jdbcTemplate.execute(sql);
        } catch (Exception ex) {
            log.warn("AI cleanup skipped for SQL [{}]: {}", sql, ex.getMessage());
        }
    }
}
