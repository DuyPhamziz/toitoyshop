package com.example.auth.service;

import com.example.auth.dto.AuthResponse;
import com.example.auth.dto.UserResponse;
import com.example.auth.entity.RefreshToken;
import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RefreshTokenRepository;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailOtpServiceImpl implements EmailOtpService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${app.jwt.refresh-expiration-ms:604800000}")
    private Long refreshTokenExpirationMs;

    private static final int OTP_VALID_MINUTES = 5;
    private static final SecureRandom RANDOM = new SecureRandom();
    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();

    private record OtpEntry(String code, LocalDateTime expiryTime) {
        boolean isExpired() {
            return LocalDateTime.now().isAfter(expiryTime);
        }
    }

    @Override
    public void sendOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        if (email == null) {
            throw new IllegalArgumentException("Email không được để trống");
        }

        // Generate secure 6-digit numeric OTP
        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(OTP_VALID_MINUTES);

        otpStorage.put(email, new OtpEntry(otp, expiry));

        log.info("=================================================");
        log.info("[EMAIL-OTP] Mã OTP cho {}: {} (Hết hạn lúc {})", email, otp, expiry);
        log.info("=================================================");
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Mã OTP Đăng Nhập ToyToiShop");
            message.setText("Xin chào,\n\nMã OTP của bạn là: " + otp + "\n\nMã này sẽ hết hạn sau " + OTP_VALID_MINUTES + " phút.\n\nTrân trọng,\nĐội ngũ ToyToiShop.");
            mailSender.send(message);
            log.info("Đã gửi email chứa mã OTP đến {}", email);
        } catch (Exception e) {
            log.error("Lỗi khi gửi email OTP đến {}: {}", email, e.getMessage());
        }
    }

    @Override
    @Transactional
    public AuthResponse verifyOtp(String rawEmail, String rawOtp) {
        String email = normalizeEmail(rawEmail);
        String otp = rawOtp != null ? rawOtp.trim() : "";

        if (email == null || otp.isBlank()) {
            throw new BadCredentialsException("Email và mã OTP không được để trống");
        }

        OtpEntry entry = otpStorage.get(email);
        if (entry == null || entry.isExpired()) {
            otpStorage.remove(email);
            throw new BadCredentialsException("Mã OTP không hợp lệ hoặc đã hết hạn. Vui lòng lấy mã mới.");
        }

        if (!entry.code().equals(otp)) {
            throw new BadCredentialsException("Mã OTP không chính xác. Vui lòng kiểm tra lại.");
        }

        // Invalidate OTP after successful verification (one-time use)
        otpStorage.remove(email);

        // Find existing user or auto-provision a new customer account
        User user = userRepository.findByEmailAndDeletedFalse(email).orElseGet(() -> createNewOtpUser(email));

        if (Boolean.FALSE.equals(user.getIsActive())) {
            throw new BadCredentialsException("Tài khoản của bạn đang bị khóa");
        }

        Role userRole = resolveEffectiveRole(user);
        if (user.getRole() == null) {
            user.setRole(userRole);
            userRepository.save(user);
        }

        String accessToken = jwtService.generateToken(email, roleClaimValue(userRole));
        String refreshTokenString = generateRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenString)
                .tokenType("Bearer")
                .user(mapToUserResponse(user))
                .build();
    }

    private User createNewOtpUser(String email) {
        String usernamePrefix = email.split("@")[0];
        String username = usernamePrefix;
        int counter = 1;
        while (userRepository.existsByUsernameAndDeletedFalse(username)) {
            username = usernamePrefix + counter++;
        }

        Role customerRole = roleRepository.findByNameIgnoreCase("customer")
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name("customer")
                        .note("Khách hàng mặc định")
                        .build()));

        User newUser = User.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .role(customerRole)
                .isActive(true)
                .createdAt(java.time.OffsetDateTime.now())
                .build();

        return userRepository.save(newUser);
    }

    private String generateRefreshToken(User user) {
        String token = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(token)
                .expiryDate(LocalDateTime.now().plusSeconds(refreshTokenExpirationMs / 1000))
                .build();
        refreshTokenRepository.save(refreshToken);
        return token;
    }

    private Role resolveEffectiveRole(User user) {
        if (user.getRole() != null) return user.getRole();
        return roleRepository.findByNameIgnoreCase("customer")
                .orElseGet(() -> roleRepository.save(Role.builder().name("customer").note("customer role").build()));
    }

    private String roleClaimValue(Role role) {
        if (role == null || role.getName() == null || role.getName().isBlank()) return "CUSTOMER";
        return role.getName().trim().toUpperCase(Locale.ROOT);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole() != null ? user.getRole().getName() : "customer")
                .firstName(user.getFirstName() != null ? user.getFirstName() : user.getUsername())
                .lastName(user.getLastName() != null ? user.getLastName() : "User")
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }

    private String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
