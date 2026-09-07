package com.example.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate limiting filter using Bucket4j
 * Limits requests per IP address to prevent brute-force and DDoS attacks
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();
    private static final String GROUP_GENERAL = "general";
    private static final String GROUP_VARIANTS = "product-variants";
    private static final String GROUP_ANALYTICS = "admin-analytics";
    private static final String GROUP_CATALOG = "catalog";

    @Value("${app.rate-limit.requests-per-minute:60}")
    private int requestsPerMinute;

    @Value("${app.rate-limit.burst-capacity:10}")
    private int burstCapacity;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Skip rate limiting for health checks and static image resources.
        String path = request.getRequestURI();
        String method = request.getMethod();
        if (shouldSkipRateLimit(path, method)) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientIp = getClientIp(request);
        String group = resolveGroup(path, method);
        String bucketKey = clientIp + ":" + group;
        Bucket bucket = buckets.computeIfAbsent(bucketKey, key -> createBucket(group));

        if (bucket.tryConsume(1)) {
            // Add rate limit headers
            response.setHeader("X-Rate-Limit-Remaining", String.valueOf(bucket.getAvailableTokens()));
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Rate limit exceeded. Please try again later.\"}");
        }
    }

    @SuppressWarnings("deprecation")
    private Bucket createBucket(String group) {
        int rpm = requestsPerMinute;
        int burst = burstCapacity;

        // Product list page can legitimately issue many variant requests in a short burst.
        if (GROUP_VARIANTS.equals(group)) {
            rpm = Math.max(requestsPerMinute * 3, 300);
            burst = Math.max(burstCapacity * 3, 90);
        } else if (GROUP_CATALOG.equals(group)) {
            rpm = Math.max(requestsPerMinute * 3, 360);
            burst = Math.max(burstCapacity * 4, 120);
        } else if (GROUP_ANALYTICS.equals(group)) {
            rpm = Math.max(requestsPerMinute * 2, 240);
            burst = Math.max(burstCapacity * 2, 60);
        }

        Bandwidth limit = Bandwidth.classic(
            burst,
            Refill.greedy(rpm, Duration.ofMinutes(1))
        );
        return Bucket.builder().addLimit(limit).build();
    }

    private boolean shouldSkipRateLimit(String path, String method) {
        if (path == null) {
            return false;
        }

        if (path.startsWith("/actuator") || path.equals("/health")) {
            return true;
        }

        if (!"GET".equalsIgnoreCase(method)) {
            return false;
        }

        return path.contains("/products/images/")
            || path.contains("/banners/images/")
            || path.contains("/users/images/");
    }

    private String resolveGroup(String path, String method) {
        if (path == null) {
            return GROUP_GENERAL;
        }

        if ("GET".equalsIgnoreCase(method) && path.matches(".*/products/[^/]+/variants(/public)?/?$")) {
            return GROUP_VARIANTS;
        }

        if ("GET".equalsIgnoreCase(method)
                && (path.startsWith("/products")
                || path.startsWith("/api/products")
                || path.startsWith("/community")
                || path.startsWith("/api/community")
                || path.startsWith("/recommendations")
                || path.startsWith("/api/recommendations")
                || path.startsWith("/public/recommendations"))) {
            return GROUP_CATALOG;
        }

        if ("GET".equalsIgnoreCase(method) && path.contains("/admin/analytics")) {
            return GROUP_ANALYTICS;
        }

        return GROUP_GENERAL;
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
