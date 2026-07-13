package com.example.staff;

import com.example.config.SecurityConfig;
import com.example.product.controller.ProductController;
import com.example.product.dto.ProductResponse;
import com.example.product.dto.UpdateProductRequest;
import com.example.product.service.ProductImageStorageService;
import com.example.product.service.ProductService;
import com.example.product.service.ProductVariantService;
import com.example.product.service.ProductViewTrackingService;
import com.example.security.AccessControlService;
import com.example.security.JwtFilter;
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

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ProductController.class)
@Import(SecurityConfig.class)
class StaffProductCrudFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductService productService;
    @MockBean
    private ProductVariantService productVariantService;
    @MockBean
    private ProductImageStorageService productImageStorageService;
    @MockBean
    private ProductViewTrackingService productViewTrackingService;
    @MockBean
    private AccessControlService accessControlService;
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
    void tcNv05_updateOrDeleteProduct_shouldUpdateApiResponse() throws Exception {
        String productId = UUID.randomUUID().toString();

        UpdateProductRequest updateRequest = UpdateProductRequest.builder()
                .name("Updated Toy")
                .description("Updated desc")
                .categoryId(UUID.randomUUID().toString())
                .isActive(true)
                .build();

        ProductResponse updatedResponse = ProductResponse.builder()
                .id(productId)
                .name("Updated Toy")
                .build();

        when(productService.updateProduct(eq(productId), any(UpdateProductRequest.class))).thenReturn(updatedResponse);
        doNothing().when(productService).deleteProduct(productId);

        mockMvc.perform(put("/products/{productId}", productId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Updated Toy"));

        mockMvc.perform(delete("/products/{productId}", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
