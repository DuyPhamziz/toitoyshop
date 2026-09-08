package com.example.customer;

import com.example.auth.dto.AuthResponse;
import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RefreshTokenRepository;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.auth.service.EmailOtpServiceImpl;
import com.example.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Field;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailOtpFlowTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private EmailOtpServiceImpl emailOtpService;

    private Role customerRole;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(emailOtpService, "refreshTokenExpirationMs", 604800000L);

        customerRole = Role.builder()
                .id(UUID.randomUUID())
                .name("customer")
                .build();
    }

    @Test
    void tcOtp01_sendOtp_success() {
        assertDoesNotThrow(() -> emailOtpService.sendOtp("test@toytoi.com"));
    }

    @Test
    void tcOtp02_verifyOtp_existingUser_success() throws Exception {
        String email = "giahuy@toytoi.com";
        emailOtpService.sendOtp(email);

        // Lấy mã OTP vừa sinh từ internal map
        String generatedOtp = extractOtp(email);
        assertNotNull(generatedOtp);

        User existingUser = User.builder()
                .id(UUID.randomUUID())
                .email(email)
                .username("giahuy")
                .role(customerRole)
                .isActive(true)
                .build();

        when(userRepository.findByEmailAndDeletedFalse(email)).thenReturn(Optional.of(existingUser));
        when(jwtService.generateToken(eq(email), any())).thenReturn("mock-access-token");

        AuthResponse response = emailOtpService.verifyOtp(email, generatedOtp);

        assertNotNull(response);
        assertEquals("mock-access-token", response.getAccessToken());
        assertEquals("giahuy", response.getUser().getUsername());
    }

    @Test
    void tcOtp03_verifyOtp_newUser_shouldAutoProvision() throws Exception {
        String email = "newuser@toytoi.com";
        emailOtpService.sendOtp(email);

        String generatedOtp = extractOtp(email);
        assertNotNull(generatedOtp);

        when(userRepository.findByEmailAndDeletedFalse(email)).thenReturn(Optional.empty());
        when(userRepository.existsByUsernameAndDeletedFalse("newuser")).thenReturn(false);
        when(roleRepository.findByNameIgnoreCase("customer")).thenReturn(Optional.of(customerRole));
        when(passwordEncoder.encode(any())).thenReturn("hashed-pwd");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });
        when(jwtService.generateToken(eq(email), any())).thenReturn("mock-new-user-token");

        AuthResponse response = emailOtpService.verifyOtp(email, generatedOtp);

        assertNotNull(response);
        assertEquals("mock-new-user-token", response.getAccessToken());
        assertEquals("newuser", response.getUser().getUsername());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void tcOtp04_verifyOtp_wrongCode_shouldThrowBadCredentialsException() {
        String email = "test@toytoi.com";
        emailOtpService.sendOtp(email);

        assertThrows(BadCredentialsException.class, () ->
                emailOtpService.verifyOtp(email, "000000")
        );
    }

    @Test
    void tcOtp05_verifyOtp_notRequested_shouldThrowBadCredentialsException() {
        assertThrows(BadCredentialsException.class, () ->
                emailOtpService.verifyOtp("unrequested@toytoi.com", "123456")
        );
    }

    @SuppressWarnings("unchecked")
    private String extractOtp(String email) throws Exception {
        Field field = EmailOtpServiceImpl.class.getDeclaredField("otpStorage");
        field.setAccessible(true);
        Map<String, Object> map = (Map<String, Object>) field.get(emailOtpService);
        Object entry = map.get(email);
        if (entry == null) return null;
        Field codeField = entry.getClass().getDeclaredField("code");
        codeField.setAccessible(true);
        return (String) codeField.get(entry);
    }
}
