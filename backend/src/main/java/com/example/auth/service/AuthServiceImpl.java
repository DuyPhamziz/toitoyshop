package com.example.auth.service;

import com.example.auth.entity.User;
import com.example.auth.dto.LoginRequest;
import com.example.auth.dto.RegisterRequest;
import com.example.auth.dto.AuthResponse;
import com.example.auth.dto.UserResponse;
import com.example.auth.entity.RefreshToken;
import com.example.auth.entity.Role;
import com.example.auth.repository.RefreshTokenRepository;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.jwt.refresh-expiration-ms:604800000}") // 7 days default
    private Long refreshTokenExpirationMs;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        String normalizedUsername = normalizeUsername(request.getUsername(), normalizedEmail);

        if (normalizedEmail == null) {
            throw new IllegalArgumentException("Email is required");
        }
        if (normalizedUsername == null) {
            throw new IllegalArgumentException("Username is required");
        }

        // Check if user already exists
        if (userRepository.existsByEmailAndDeletedFalse(normalizedEmail)) {
            throw new IllegalArgumentException("Email already exists");
        }
        if (userRepository.existsByUsernameAndDeletedFalse(normalizedUsername)) {
            throw new IllegalArgumentException("Username already exists");
        }

        // Create new user
        Role defaultRole = fetchOrCreateRole("customer");
        User user = User.builder()
                .username(normalizedUsername)
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(normalizeOptional(request.getFirstName()))
                .lastName(normalizeOptional(request.getLastName()))
                .phone(normalizeOptional(request.getPhone()))
                .role(defaultRole)
            .isActive(true)
                .build();

        user = userRepository.save(user);

        // Generate tokens
        String accessToken = jwtService.generateToken(user.getEmail(), roleClaimValue(user.getRole()));
        String refreshTokenString = generateRefreshToken(user);

        // Build response
        UserResponse userResponse = mapToUserResponse(user);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenString)
                .tokenType("Bearer")
                .user(userResponse)
                .build();
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        if (normalizedEmail == null) {
            throw new BadCredentialsException("Invalid email or password");
        }

        // Find user
        User user = userRepository.findByEmailAndDeletedFalse(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        // Check password
        String rawPassword = request.getPassword();
        String storedPassword = user.getPassword();

        boolean authenticated;
        if (isBcryptHash(storedPassword)) {
            authenticated = passwordEncoder.matches(rawPassword, storedPassword);
        } else {
            // CRITICAL: Use MessageDigest.isEqual for constant-time comparison
            // to prevent timing attacks. Do NOT use String.equals()
            authenticated = rawPassword != null &&
                rawPassword.length() == storedPassword.length() &&
                java.security.MessageDigest.isEqual(
                    rawPassword.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                    storedPassword.getBytes(java.nio.charset.StandardCharsets.UTF_8)
                );
            if (authenticated) {
                // Migrate legacy password to bcrypt
                user.setPassword(passwordEncoder.encode(rawPassword));
                userRepository.save(user);
            }
        }

        if (!authenticated) {
            throw new BadCredentialsException("Invalid email or password");
        }

        if (isLocked(user)) {
            throw new BadCredentialsException("Account is locked");
        }

        // Generate tokens
        Role userRole = resolveEffectiveRole(user);
        if (user.getRole() == null) {
            user.setRole(userRole);
            userRepository.save(user);
        }
        String accessToken = jwtService.generateToken(normalizedEmail, roleClaimValue(userRole));
        String refreshTokenString = generateRefreshToken(user);

        // Build response
        UserResponse userResponse = mapToUserResponse(user);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenString)
                .tokenType("Bearer")
                .user(userResponse)
                .build();
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(String refreshTokenString) {
        RefreshToken refreshToken = refreshTokenRepository.findByTokenAndRevokedFalse(refreshTokenString)
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));

        if (refreshToken.isExpired()) {
            throw new BadCredentialsException("Refresh token expired");
        }

        User user = refreshToken.getUser();

        // Generate new tokens
        Role userRole = resolveEffectiveRole(user);
        String accessToken = jwtService.generateToken(user.getEmail(), roleClaimValue(userRole));
        String newRefreshTokenString = generateRefreshToken(user);

        // Revoke old refresh token
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        // Build response
        UserResponse userResponse = mapToUserResponse(user);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(newRefreshTokenString)
                .tokenType("Bearer")
                .user(userResponse)
                .build();
    }

    @Override
    @Transactional
    public void logout(String refreshTokenString) {
        refreshTokenRepository.findByToken(refreshTokenString).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    private String generateRefreshToken(User user) {
        String token = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
                .token(token)
                .user(user)
                .expiryDate(LocalDateTime.now().plusSeconds(refreshTokenExpirationMs / 1000))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);
        return token;
    }

    private UserResponse mapToUserResponse(User user) {
        Role effectiveRole = resolveEffectiveRole(user);
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
            .role(roleClaimValue(effectiveRole))
            .enabled(!isLocked(user))
                .firstName(user.getFirstName() != null ? user.getFirstName() : user.getUsername())
                .lastName(user.getLastName() != null ? user.getLastName() : "User")
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }

    private boolean isBcryptHash(String password) {
        if (password == null) {
            return false;
        }
        return password.startsWith("$2a$")
                || password.startsWith("$2b$")
                || password.startsWith("$2y$");
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            return null;
        }
        String normalized = email.trim().toLowerCase();
        return normalized.isEmpty() ? null : normalized;
    }

    private String normalizeUsername(String username, String normalizedEmail) {
        String normalized = normalizeOptional(username);
        if (normalized != null) {
            return normalized;
        }

        if (normalizedEmail == null) {
            return null;
        }

        String emailPrefix = normalizedEmail.split("@")[0];
        return emailPrefix == null || emailPrefix.isBlank() ? null : emailPrefix;
    }

    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        return normalized.isEmpty() ? null : normalized;
    }

    private Role resolveEffectiveRole(User user) {
        if (user.getRole() != null) {
            return user.getRole();
        }

        return fetchOrCreateRole("customer");
    }

    private Role fetchOrCreateRole(String roleName) {
        String normalized = roleName == null ? "customer" : roleName.trim().toLowerCase(Locale.ROOT);
        return roleRepository.findByNameIgnoreCase(normalized)
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(normalized)
                        .note(normalized + " role")
                        .build()));
    }

    private String roleClaimValue(Role role) {
        if (role == null || role.getName() == null || role.getName().isBlank()) {
            return "CUSTOMER";
        }
        return role.getName().trim().toUpperCase(Locale.ROOT);
    }

    private boolean isLocked(User user) {
        return user.getIsActive() != null && !user.getIsActive();
    }
}
