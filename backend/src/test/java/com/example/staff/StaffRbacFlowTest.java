package com.example.staff;

import com.example.admin.controller.AdminGovernanceController;
import com.example.admin.service.ExcelExportService;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import com.example.config.SecurityConfig;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentRepository;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductViewRepository;
import com.example.product.service.ProductCleanupService;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import com.example.review.service.CommunityService;
import com.example.security.JwtFilter;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminGovernanceController.class)
@Import(SecurityConfig.class)
class StaffRbacFlowTest {

    @Autowired
    private MockMvc mockMvc;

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
    private ProductCleanupService productCleanupService;
    @MockBean
    private ExcelExportService excelExportService;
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
    @WithMockUser(roles = "STAFF")
    void tcNv08_staffShouldNotAccessAdminFunctions() throws Exception {
        mockMvc.perform(get("/admin/users"))
                .andExpect(status().isForbidden());
    }
}
