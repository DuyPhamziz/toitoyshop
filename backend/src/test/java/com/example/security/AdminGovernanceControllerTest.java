package com.example.security;

import com.example.admin.controller.AdminGovernanceController;
import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.config.SecurityConfig;
import com.example.order.entity.Order;
import com.example.order.entity.Payment;
import com.example.order.repository.PaymentRepository;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductViewRepository;
import com.example.product.service.ProductCleanupService;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import com.example.review.service.CommunityService;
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
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminGovernanceController.class)
@Import(SecurityConfig.class)
class AdminGovernanceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private RoleRepository roleRepository;

    @MockBean
    private ProductRepository productRepository;

    @MockBean
    private CategoryRepository categoryRepository;

    @MockBean
    private OrderRepository orderRepository;

    @MockBean
    private OrderItemRepository orderItemRepository;

    @MockBean
    private PaymentRepository paymentRepository;

    @MockBean
    private ProductViewRepository productViewRepository;

    @MockBean
    private EnhancedRecommendationService enhancedRecommendationService;

    @MockBean
    private RecommendationMiningCoordinator recommendationMiningCoordinator;

    @MockBean
    private CommunityService communityService;

    @MockBean
    private com.example.admin.service.ExcelExportService excelExportService;


    @MockBean
    private ProductCleanupService productCleanupService;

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
    @WithMockUser(roles = "ADMIN")
    void getUsers_shouldAllowAdmin() throws Exception {
        User user = User.builder()
                .id(UUID.randomUUID())
                .username("customer1")
                .email("customer1@example.com")
                .role(Role.builder().name("customer").build())
            .isActive(true)
                .build();
        when(userRepository.findAll()).thenReturn(List.of(user));

        mockMvc.perform(get("/admin/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].email").value("customer1@example.com"));
    }

    @Test
    @WithMockUser(roles = "STAFF")
    void getUsers_shouldForbidStaff() throws Exception {
        mockMvc.perform(get("/admin/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void lockUser_shouldPersistLockedStatus() throws Exception {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .username("customer1")
                .email("customer1@example.com")
                .role(Role.builder().name("customer").build())
            .isActive(true)
                .build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(post("/admin/users/{userId}/lock", userId))
                .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("LOCKED"));
    }

        @Test
        @WithMockUser(roles = "CUSTOMER")
        void adminEndpoints_shouldRejectNonAdminWith403() throws Exception {
        mockMvc.perform(get("/admin/users"))
            .andExpect(status().isForbidden());
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        void updateUser_shouldAllowRoleAssignmentFromStaffToAdmin() throws Exception {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
            .id(userId)
            .username("staff-user")
            .email("staff@example.com")
            .role(Role.builder().name("staff").build())
            .isActive(true)
            .build();

        Role adminRole = Role.builder().id(UUID.randomUUID()).name("admin").build();

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(roleRepository.findByNameIgnoreCase("admin")).thenReturn(Optional.of(adminRole));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        String payload = objectMapper.writeValueAsString(java.util.Map.of("role", "admin"));

        mockMvc.perform(put("/admin/users/{userId}", userId)
                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.role").value("admin"));
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        void retrainRecommendation_shouldRunMiningAndReturnGeneratedCount() throws Exception {
            when(recommendationMiningCoordinator.runMining(any(), any(), any())).thenReturn(5);

        mockMvc.perform(post("/admin/recommendation/retrain"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("completed"))
            .andExpect(jsonPath("$.data.generatedRecommendations").value(5));

            verify(recommendationMiningCoordinator).runMining(null, null, null);
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        void revenueStatistics_shouldUsePaymentTableData() throws Exception {
        OffsetDateTime when = OffsetDateTime.parse("2026-04-01T10:00:00Z");

        Payment success = Payment.builder()
            .status("SUCCESS")
            .amount(new java.math.BigDecimal("100000"))
            .payTime(when)
            .build();
        Payment failed = Payment.builder()
            .status("FAILED")
            .amount(new java.math.BigDecimal("50000"))
            .payTime(when)
            .build();

        when(paymentRepository.findAll()).thenReturn(List.of(success, failed));

        mockMvc.perform(get("/admin/analytics/revenue")
                .param("start_date", "2026-04-01")
                .param("end_date", "2026-04-02")
                .param("group_by", "day"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].revenue").value(100000));
        }

        @Test
        @WithMockUser(roles = "ADMIN")
        void salesReport_shouldMatchOrderTotalsForReportValidation() throws Exception {
        OffsetDateTime when = OffsetDateTime.parse("2026-04-01T10:00:00Z");
        Order o1 = Order.builder().id(UUID.randomUUID()).total(new java.math.BigDecimal("120000")).createdAt(when).build();
        Order o2 = Order.builder().id(UUID.randomUUID()).total(new java.math.BigDecimal("80000")).createdAt(when).build();

        when(orderRepository.findAll()).thenReturn(List.of(o1, o2));
        when(orderItemRepository.findAll()).thenReturn(List.of());

        mockMvc.perform(get("/admin/reports/sales")
                .param("from", "2026-04-01")
                .param("to", "2026-04-02"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalRevenue").value(200000));
        }
}
