package com.example.customer;

import com.example.config.SecurityConfig;
import com.example.product.controller.ProductController;
import com.example.product.dto.ProductResponse;
import com.example.product.service.ProductImageStorageService;
import com.example.product.service.ProductService;
import com.example.product.service.ProductVariantService;
import com.example.product.service.ProductViewTrackingService;
import com.example.recommendation.controller.PublicRecommendationController;
import com.example.recommendation.repository.ProductRecommendationRepository;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.security.AccessControlService;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ProductController.class, PublicRecommendationController.class})
@Import(SecurityConfig.class)
class ProductRecommendationCustomerFlowTest {

    @Autowired
    private MockMvc mockMvc;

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
    private ProductRecommendationRepository recommendationRepository;
    @MockBean
    private EnhancedRecommendationService enhancedRecommendationService;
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
    void tcKh03_searchAndRecommendation_shouldReturnProductsAndFpGrowthSuggestion() throws Exception {
        ProductResponse found = ProductResponse.builder()
                .id(UUID.randomUUID().toString())
                .name("Lego Car")
                .build();

        Page<ProductResponse> page = new PageImpl<>(List.of(found), PageRequest.of(0, 20), 1);
        when(productService.searchProducts(eq("lego"), any(PageRequest.class))).thenReturn(page);

        UUID productId = UUID.randomUUID();
        UUID recommendedId = UUID.randomUUID();

        ProductRecommendationRepository.RecommendationLite lite = new ProductRecommendationRepository.RecommendationLite() {
            @Override
            public UUID getRecommendedProductId() {
                return recommendedId;
            }

            @Override
            public Double getConfidence() {
                return 0.86;
            }
        };

        when(recommendationRepository.findRecommendationsLiteByProductId(eq(productId), any(PageRequest.class)))
                .thenReturn(List.of(lite));
        when(productService.getProductById(recommendedId.toString()))
                .thenReturn(ProductResponse.builder().id(recommendedId.toString()).name("Lego Truck").build());

        mockMvc.perform(get("/products/search")
                        .param("keyword", "lego")
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content[0].name").value("Lego Car"));

        mockMvc.perform(get("/products/{productId}/recommendations", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Lego Truck"));
    }

    @Test
    void tcKh04_searchNoResult_shouldReturnKhongTimThayMessage() throws Exception {
        Page<ProductResponse> emptyPage = new PageImpl<>(List.of(), PageRequest.of(0, 20), 0);
        when(productService.searchProducts(eq("khongtontai"), any(PageRequest.class))).thenReturn(emptyPage);

        mockMvc.perform(get("/products/search")
                        .param("keyword", "khongtontai")
                        .param("page", "0")
                        .param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Khong tim thay"))
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.content").isEmpty());
    }

    @Test
    void tcKh05_personalizedRecommendation_guestAndUser() throws Exception {
        UUID userId = UUID.randomUUID();
        UUID recId = UUID.randomUUID();

        when(accessControlService.getCurrentUserId()).thenReturn(userId);
        when(enhancedRecommendationService.getPersonalizedRecommendations(eq(userId), eq(8)))
                .thenReturn(List.of(new EnhancedRecommendationService.ScoredProduct(recId, 0.95)));
        when(productService.getProductById(recId.toString()))
                .thenReturn(ProductResponse.builder().id(recId.toString()).name("Gundam Barbatos").build());

        // Logged-in user gets personalized results
        mockMvc.perform(get("/recommendations/personalized").param("limit", "8"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Gundam Barbatos"));

        // Guest user falls back to home recommendations smoothly without 401
        when(accessControlService.getCurrentUserId()).thenReturn(null);
        when(recommendationRepository.findHomeRecommendationsLite(any(PageRequest.class)))
                .thenReturn(List.of());

        mockMvc.perform(get("/recommendations/personalized").param("limit", "8"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
