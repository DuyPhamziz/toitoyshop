package com.example.security;

import com.example.config.SecurityConfig;
import com.example.order.controller.OrderController;
import com.example.order.dto.OrderResponse;
import com.example.order.service.OrderService;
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

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = OrderController.class)
@Import(SecurityConfig.class)
class OrderControllerOwnershipTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderService orderService;

    @MockBean
    private JwtFilter jwtFilter;

    @MockBean
    private AccessControlService accessControlService;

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
    void getUserOrders_shouldForbidCustomerWhenAccessingOtherUserOrders() throws Exception {
        String targetUserId = UUID.randomUUID().toString();
        when(accessControlService.canAccessOrderUserId(targetUserId)).thenReturn(false);

        mockMvc.perform(get("/orders/user/{userId}", targetUserId))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void getUserOrders_shouldAllowCustomerWhenAccessingOwnOrders() throws Exception {
        String targetUserId = UUID.randomUUID().toString();
        when(accessControlService.canAccessOrderUserId(targetUserId)).thenReturn(true);
        when(orderService.getUserOrders(targetUserId)).thenReturn(List.of(OrderResponse.builder().build()));

        mockMvc.perform(get("/orders/user/{userId}", targetUserId))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateOrderStatus_shouldAllowAdmin() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .put("/orders/{orderId}/status/{status}", UUID.randomUUID(), "processing"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "STAFF")
    void updateOrderStatus_shouldAllowStaff() throws Exception {
        String orderId = UUID.randomUUID().toString();
        when(orderService.updateOrderStatus(orderId, "processing")).thenReturn(OrderResponse.builder().build());

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .put("/orders/{orderId}/status/{status}", orderId, "processing"))
                .andExpect(status().isOk());
    }
}
