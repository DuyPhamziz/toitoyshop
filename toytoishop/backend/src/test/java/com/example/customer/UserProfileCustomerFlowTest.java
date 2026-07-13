package com.example.customer;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.config.SecurityConfig;
import com.example.security.AccessControlService;
import com.example.security.JwtFilter;
import com.example.user.controller.UserProfileController;
import com.example.user.entity.UserAddress;
import com.example.user.entity.UserProfile;
import com.example.user.repository.UserAddressRepository;
import com.example.user.repository.UserProfileRepository;
import com.example.user.service.UserImageStorageService;
import com.example.user.service.VietnamAddressValidator;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = UserProfileController.class)
@Import(SecurityConfig.class)
class UserProfileCustomerFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserRepository userRepository;
    @MockBean
    private AccessControlService accessControlService;
    @MockBean
    private UserImageStorageService userImageStorageService;
    @MockBean
    private UserProfileRepository userProfileRepository;
    @MockBean
    private UserAddressRepository userAddressRepository;
    @MockBean
    private VietnamAddressValidator vietnamAddressValidator;
    @MockBean
    private JwtFilter jwtFilter;

    @BeforeEach
    void passThroughJwtFilter() throws Exception {
        doAnswer(invocation -> {
            ServletRequest request = invocation.getArgument(0);
            ServletResponse response = invocation.getArgument(1);
            FilterChain chain = invocation.getArgument(2);
            chain.doFilter(request, response);
            return null;
        }).when(jwtFilter).doFilter(any(), any(), any());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void tcKh08_updateMyProfile_shouldPersistProfileAndAddress() throws Exception {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .username("oldName")
                .email("old@example.com")
                .phone("0900000000")
                .build();

        when(accessControlService.getCurrentUserId()).thenReturn(userId);
        when(vietnamAddressValidator.isValidVietnamProvince("Ha Noi")).thenReturn(true);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userProfileRepository.findByUserId(userId)).thenReturn(Optional.empty());
        when(userProfileRepository.save(any(UserProfile.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userAddressRepository.findByUserIdOrderByCreatedAtDesc(userId))
                .thenReturn(List.of())
                .thenReturn(List.of(UserAddress.builder().user(user).recipientName("Nguyen Van A").build()));
        when(userAddressRepository.save(any(UserAddress.class))).thenAnswer(invocation -> invocation.getArgument(0));

        String payload = objectMapper.writeValueAsString(java.util.Map.of(
                "fullName", "Nguyen Van A",
                "email", "new@example.com",
                "phone", "0911222333",
                "bio", "Khach hang than thiet",
                "address", java.util.Map.of(
                        "recipientName", "Nguyen Van A",
                        "phone", "0911222333",
                        "province", "Ha Noi",
                        "district", "Cau Giay",
                        "ward", "Dich Vong",
                        "street", "123 ABC",
                        "zipCode", "100000",
                        "isDefault", true
                )
        ));

        mockMvc.perform(put("/users/me/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.fullName").value("Nguyen Van A"))
                .andExpect(jsonPath("$.data.email").value("new@example.com"));

        verify(userRepository).save(any(User.class));
        verify(userProfileRepository).save(any(UserProfile.class));
        verify(userAddressRepository).save(any(UserAddress.class));
        verify(userAddressRepository).clearDefaultForUser(eq(userId));
    }
}
