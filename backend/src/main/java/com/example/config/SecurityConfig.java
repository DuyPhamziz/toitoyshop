package com.example.config;

import com.example.common.dto.ApiResponse;
import com.example.security.JwtFilter;
import com.example.security.RateLimitFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final RateLimitFilter rateLimitFilter;

    @Value("${cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private String allowedOrigins;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins.split(",")));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                // Custom error handlers: trả JSON thay vì trang HTML lỗi mặc định
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(authenticationEntryPoint())
                        .accessDeniedHandler(accessDeniedHandler())
                )
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers(
                        new AntPathRequestMatcher("/products/*/view", "POST"),
                        new AntPathRequestMatcher("/api/products/*/view", "POST")
                    ).permitAll()
                    // Staff operational endpoints
                    .requestMatchers(HttpMethod.POST, "/products/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.PUT, "/products/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.PATCH, "/products/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.PATCH, "/variants/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.DELETE, "/products/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.POST, "/categories/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.PUT, "/categories/**").hasRole("STAFF")
                    .requestMatchers(HttpMethod.DELETE, "/categories/**").hasRole("STAFF")
                    .requestMatchers("/inventory/**").hasAnyRole("STAFF", "ADMIN")

                    // Customer-only interactive endpoints (also allow STAFF and ADMIN)
                    .requestMatchers("/api/cart/**").hasRole("CUSTOMER")
                    .requestMatchers("/wallet/**").hasRole("CUSTOMER")
                    // Public: /recommendations/home (trending/general) — permit before the role rule above
                        .requestMatchers(
                            new AntPathRequestMatcher("/recommendations/home", "GET"),
                            new AntPathRequestMatcher("/api/recommendations/home", "GET"),
                            new AntPathRequestMatcher("/recommendations/personalized", "GET"),
                            new AntPathRequestMatcher("/api/recommendations/personalized", "GET"),
                            new AntPathRequestMatcher("/public/recommendations/**", "GET"),
                            new AntPathRequestMatcher("/api/public/recommendations/**", "GET")
                        ).permitAll()
                    .requestMatchers("/api/recommendations/**").hasRole("CUSTOMER")
                    // Public: product recommendations (frequently bought together)
                        .requestMatchers(
                            new AntPathRequestMatcher("/products/*/recommendations", "GET"),
                            new AntPathRequestMatcher("/api/products/*/recommendations", "GET")
                        ).permitAll()
                    .requestMatchers(HttpMethod.POST, "/comments/**", "/likes/**").hasRole("CUSTOMER")
                    .requestMatchers(HttpMethod.DELETE, "/likes/**").hasRole("CUSTOMER")
                    .requestMatchers(HttpMethod.DELETE, "/comments/**").authenticated()
                    .requestMatchers(HttpMethod.PATCH, "/comments/**").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers(HttpMethod.GET, "/comments/user/**", "/likes/user/**").hasRole("CUSTOMER")
                    .requestMatchers(HttpMethod.GET, "/comments/moderation/**").hasAnyRole("STAFF", "ADMIN")

                        // Public endpoints
                    .requestMatchers("/auth/**", "/chatbot/**", "/api/chatbot/**").permitAll()
                    // Admin/staff product endpoints — must come BEFORE the public /products/** permitAll
                    .requestMatchers(HttpMethod.GET, "/products/admin/**").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers(HttpMethod.GET, "/categories/**", "/products/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/users/images/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/public/**", "/api/public/**").permitAll()
                    .requestMatchers(HttpMethod.POST, "/banners/**").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers(HttpMethod.PUT, "/banners/**").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers(HttpMethod.DELETE, "/banners/**").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers(HttpMethod.POST, "/banners/upload-image").hasAnyRole("STAFF", "ADMIN")
                    .requestMatchers("/banners/active", "/banners/images/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/comments/product/**", "/likes/product/**", "/community/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/payments/vnpay-return").permitAll()
                    .requestMatchers("/promotions/public", "/promotions/validate").permitAll()
                    .requestMatchers("/api/promotions/public", "/api/promotions/validate").permitAll()

                        // Admin & Staff shared analytics/overview endpoints
                        .requestMatchers("/admin/analytics/**", "/admin/system/overview", "/admin/reports/**", "/admin/recommendations/stats").hasAnyRole("STAFF", "ADMIN")

                        // Admin endpoints
                        .requestMatchers("/admin/**").hasRole("ADMIN")

                        // Staff endpoints
                        .requestMatchers("/staff/**").hasRole("STAFF")

                        // Authenticated user endpoints
                        .requestMatchers("/user/**").authenticated()
                        .requestMatchers("/orders/**").authenticated()

                        // All other requests require authentication
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterAfter(rateLimitFilter, JwtFilter.class);

        return http.build();
    }

    /**
     * Custom 401 handler: trả JSON {success: false, message: "Chưa đăng nhập..."}
     */
    @Bean
    public AuthenticationEntryPoint authenticationEntryPoint() {
        return (request, response, authException) -> {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ApiResponse<Object> apiResponse = ApiResponse.error("Chưa đăng nhập hoặc phiên hết hạn. Vui lòng đăng nhập lại!");
            response.getWriter().write(new ObjectMapper().writeValueAsString(apiResponse));
        };
    }

    /**
     * Custom 403 handler: trả JSON {success: false, message: "Không đủ quyền..."}
     */
    @Bean
    public AccessDeniedHandler accessDeniedHandler() {
        return (request, response, accessDeniedException) -> {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            String message = "Bạn không có quyền truy cập vào tài nguyên này.";
            if (accessDeniedException != null) {
                message = "Không đủ quyền: " + accessDeniedException.getMessage();
            }
            ApiResponse<Object> apiResponse = ApiResponse.error(message);
            response.getWriter().write(new ObjectMapper().writeValueAsString(apiResponse));
        };
    }
}
