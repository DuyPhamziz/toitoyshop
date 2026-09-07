package com.example.security;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        String email;

        try {
            email = jwtService.extractEmail(token);
        } catch (Exception ex) {
            log.warn("[JWT] Failed to extract email from token: {}", ex.getMessage());
            filterChain.doFilter(request, response);
            return;
        }

        if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            User user = userRepository.findByEmailAndDeletedFalse(email).orElse(null);

            if (user == null) {
                log.warn("[JWT] User not found for email: {}", email);
                filterChain.doFilter(request, response);
                return;
            }

            if (jwtService.isTokenValid(token, email)) {
                // Extract role from token — guard against null role
                String role = jwtService.extractRole(token);
                if (role == null) {
                    log.warn("[JWT] No role claim found in token for email: {}", email);
                    filterChain.doFilter(request, response);
                    return;
                }

                // Ensure role has ROLE_ prefix for Spring Security
                String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;

                log.info("[JWT] Auth: email={}, role={}, authority={}, path={}",
                        email, role, authority, request.getRequestURI());

                List<SimpleGrantedAuthority> authorities = Collections.singletonList(
                        new SimpleGrantedAuthority(authority)
                );

                // Use JwtUserDetails as principal so @AuthenticationPrincipal works
                JwtUserDetails userDetails = new JwtUserDetails(email, user.getId().toString(), authorities);

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails,  // <-- Principal = JwtUserDetails (not just email String)
                        null,
                        authorities
                );

                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } else {
                log.warn("[JWT] Token is invalid for email: {}", email);
            }
        }

        filterChain.doFilter(request, response);
    }
}
