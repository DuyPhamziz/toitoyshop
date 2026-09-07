package com.example.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

@Configuration
@Slf4j
public class CorsConfig implements WebMvcConfigurer {

    @Value("${cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private String allowedOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        String[] origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toArray(String[]::new);

        // SECURITY: Check for dangerous wildcards
        boolean hasWildcard = Arrays.asList(origins).contains("*");
        boolean hasInsecureOrigins = Arrays.asList(origins).stream()
                .anyMatch(origin -> origin.startsWith("http://") && !origin.matches("http://localhost:.*"));

        if (hasInsecureOrigins) {
            log.warn("[CORS] WARNING: Using non-localhost HTTP origins is insecure for production!");
        }

        var registration = registry.addMapping("/**")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Authorization", "Content-Type", "X-Requested-With", "X-User-Id")
                .exposedHeaders("X-Rate-Limit-Remaining")
                .allowCredentials(true)
                .maxAge(3600); // 1 hour cache

        if (hasWildcard) {
            // SECURITY: When using wildcard, cannot use allowCredentials(true)
            // This is a common security trade-off
            registration.allowedOriginPatterns("*");
            log.warn("[CORS] WARNING: Using wildcard CORS origins. This disables allowCredentials.");
        } else {
            registration.allowedOrigins(origins);
        }
    }
}
