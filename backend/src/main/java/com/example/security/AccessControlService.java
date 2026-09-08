package com.example.security;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccessControlService {

    private final UserRepository userRepository;

    public boolean isCurrentUser(String userId) {
        try {
            return isCurrentUser(UUID.fromString(userId));
        } catch (Exception ex) {
            log.warn("[AccessControl] Error checking current user for userId {}: {}", userId, ex.getMessage());
            return false;
        }
    }

    public boolean isCurrentUser(UUID userId) {
        UUID currentUserId = getCurrentUserId();
        boolean result = currentUserId != null && currentUserId.equals(userId);
        if (log.isDebugEnabled()) {
            log.debug("[AccessControl] isCurrentUser - current: {} | target: {} | result: {}",
                currentUserId, userId, result);
        }
        return result;
    }

    public boolean canAccessUserId(String userId) {
        if (isAdmin()) {
            return true;
        }
        return isCurrentUser(userId);
    }

    public boolean canAccessUserId(UUID userId) {
        if (isAdmin()) {
            return true;
        }
        return isCurrentUser(userId);
    }

    public boolean canAccessOrderUserId(String userId) {
        if (isStaff()) {
            return true;
        }
        return isCurrentUser(userId);
    }

    public boolean canAccessOrderUserId(UUID userId) {
        if (isStaff()) {
            return true;
        }
        return isCurrentUser(userId);
    }

    public boolean isAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getAuthorities() == null) {
            log.debug("[AccessControl] isAdmin - no authentication found");
            return false;
        }

        boolean result = authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority));

        log.debug("[AccessControl] isAdmin - authorities: {} | result: {}",
            authentication.getAuthorities().stream().map(Object::toString).toList(), result);
        return result;
    }

    public boolean isStaff() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getAuthorities() == null) {
            log.debug("[AccessControl] isStaff - no authentication found");
            return false;
        }

        boolean result = authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .anyMatch(authority -> "ROLE_STAFF".equals(authority));

        log.debug("[AccessControl] isStaff - authorities: {} | result: {}",
            authentication.getAuthorities().stream().map(Object::toString).toList(), result);
        return result;
    }

    public boolean isCustomer() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getAuthorities() == null) {
            return false;
        }

        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .anyMatch(authority -> "ROLE_CUSTOMER".equals(authority));
    }

    public UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            log.debug("[AccessControl] getCurrentUserId - no authentication");
            return null;
        }

        String email = null;

        // Principal can be JwtUserDetails (after our fix) or a plain String
        Object principal = authentication.getPrincipal();
        if (principal instanceof JwtUserDetails jwtUser) {
            email = jwtUser.getEmail();
        } else if (principal instanceof String str) {
            email = str;
        } else if (authentication.getName() != null) {
            email = authentication.getName();
        }

        if (email == null) {
            log.debug("[AccessControl] getCurrentUserId - could not extract email from principal: {}",
                principal != null ? principal.getClass().getSimpleName() : "null");
            return null;
        }

        log.debug("[AccessControl] getCurrentUserId - looking up user with email: {}", email);

        User user = userRepository.findByEmailAndDeletedFalse(email).orElse(null);

        if (user == null) {
            log.warn("[AccessControl] getCurrentUserId - user not found for email: {}", email);
            return null;
        }

        log.debug("[AccessControl] getCurrentUserId - found userId: {}", user.getId());
        return user.getId();
    }

    /**
     * Get current authenticated user ID as String, or null if not authenticated.
     * Convenience wrapper around getCurrentUserId().
     */
    public String getCurrentUserIdStr() {
        UUID userId = getCurrentUserId();
        return userId != null ? userId.toString() : null;
    }

    /**
     * Get current authenticated email from security context
     */
    public String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }

    /**
     * Get current user's role from security context
     */
    public String getCurrentUserRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getAuthorities() == null) {
            return null;
        }

        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .orElse(null);
    }
}
