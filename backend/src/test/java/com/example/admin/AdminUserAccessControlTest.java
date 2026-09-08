package com.example.admin;

import com.example.auth.dto.LoginRequest;
import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RefreshTokenRepository;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.auth.service.AuthServiceImpl;
import com.example.email.service.EmailService;
import com.example.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUserAccessControlTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private EmailService emailService;

    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "01234567890123456789012345678901");
        ReflectionTestUtils.setField(jwtService, "jwtExpirationMs", 3600000L);
        jwtService.validateConfiguration();

        passwordEncoder = new BCryptPasswordEncoder();

        authService = new AuthServiceImpl(
                userRepository,
                roleRepository,
                refreshTokenRepository,
                jwtService,
                passwordEncoder,
                emailService
        );
        ReflectionTestUtils.setField(authService, "refreshTokenExpirationMs", 604800000L);
    }

    @Test
    void tcAd01_lockedUserShouldNotLogin() {
        User locked = User.builder()
                .id(UUID.randomUUID())
                .email("locked@example.com")
                .username("locked-user")
                .password(passwordEncoder.encode("Password123"))
                .role(Role.builder().name("customer").build())
                .isActive(false)
                .build();

        when(userRepository.findByEmailAndDeletedFalse("locked@example.com"))
                .thenReturn(Optional.of(locked));

        LoginRequest request = LoginRequest.builder()
                .email("locked@example.com")
                .password("Password123")
                .build();

        assertThrows(BadCredentialsException.class, () -> authService.login(request));
    }
}
