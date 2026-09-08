package com.example.customer;

import com.example.auth.dto.AuthResponse;
import com.example.auth.dto.LoginRequest;
import com.example.auth.dto.RegisterRequest;
import com.example.auth.entity.RefreshToken;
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

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceCustomerFlowTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailService emailService;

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
    void tcKh01_registerThenLogin_shouldReturnJwtTokens() {
        Role customerRole = Role.builder().name("customer").build();

        when(roleRepository.findByNameIgnoreCase("customer")).thenReturn(Optional.of(customerRole));
        when(userRepository.existsByEmailAndDeletedFalse("customer01@example.com")).thenReturn(false);
        when(userRepository.existsByUsernameAndDeletedFalse("customer01")).thenReturn(false);
        User persistedUser = User.builder()
                .id(UUID.randomUUID())
                .username("customer01")
                .email("customer01@example.com")
                .password(passwordEncoder.encode("Password123"))
                .role(customerRole)
                .isActive(true)
                .build();

        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            if (u.getEmail() != null && u.getEmail().equals("customer01@example.com")) {
                return persistedUser;
            }
            return u;
        });
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userRepository.findByEmailAndDeletedFalse("customer01@example.com")).thenReturn(Optional.of(persistedUser));

        RegisterRequest registerRequest = RegisterRequest.builder()
                .username("customer01")
                .email("customer01@example.com")
                .password("Password123")
                .build();

        AuthResponse registerResponse = authService.register(registerRequest);
        assertNotNull(registerResponse.getAccessToken());
        assertFalse(registerResponse.getAccessToken().isBlank());

        LoginRequest loginRequest = LoginRequest.builder()
                .email("customer01@example.com")
                .password("Password123")
                .build();

        AuthResponse loginResponse = authService.login(loginRequest);
        assertNotNull(loginResponse.getAccessToken());
        assertFalse(loginResponse.getAccessToken().isBlank());
    }

    @Test
    void tcKh02_loginWithWrongPassword_shouldRejectToken() {
        Role customerRole = Role.builder().name("customer").build();
        User existingUser = User.builder()
                .id(UUID.randomUUID())
                .email("customer02@example.com")
                .password(passwordEncoder.encode("CorrectPassword"))
                .username("customer02")
                .role(customerRole)
                .isActive(true)
                .build();

        when(userRepository.findByEmailAndDeletedFalse("customer02@example.com"))
                .thenReturn(Optional.of(existingUser));

        LoginRequest wrongRequest = LoginRequest.builder()
                .email("customer02@example.com")
                .password("WrongPassword")
                .build();

        assertThrows(BadCredentialsException.class, () -> authService.login(wrongRequest));
    }
}
