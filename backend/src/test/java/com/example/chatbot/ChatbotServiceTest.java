package com.example.chatbot;

import com.example.chatbot.dto.ChatMessageRequest;
import com.example.chatbot.dto.ChatMessageResponse;
import com.example.chatbot.service.ChatbotServiceImpl;
import com.example.product.entity.Category;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatbotServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ChatbotServiceImpl chatbotService;

    private Product mockProduct;

    @BeforeEach
    void setUp() {
        mockProduct = Product.builder()
                .id(UUID.randomUUID())
                .name("RG 1/144 Gundam Epyon")
                .currentPrice(BigDecimal.valueOf(950000))
                .salePrice(BigDecimal.valueOf(850000))
                .category(Category.builder().name("Gundam Gunpla").build())
                .imageUrl("https://example.com/epyon.jpg")
                .build();
    }

    @Test
    void tcChatbot01_greeting_shouldReturnGreetingAndTrendingProducts() {
        when(productRepository.findLatestDisplayableProducts(any(Pageable.class)))
                .thenReturn(List.of(mockProduct));

        ChatMessageRequest request = ChatMessageRequest.builder()
                .message("Chào shop, alo!")
                .build();

        ChatMessageResponse response = chatbotService.processMessage(request, null);

        assertNotNull(response);
        assertEquals("GREETING", response.getIntent());
        assertTrue(response.getReply().contains("Konnichiwa"));
        assertEquals(1, response.getSuggestions().size());
        assertEquals("RG 1/144 Gundam Epyon", response.getSuggestions().get(0).getName());
    }

    @Test
    void tcChatbot02_policyInquiry_shouldReturnStorePolicy() {
        ChatMessageRequest request = ChatMessageRequest.builder()
                .message("Shop có chính sách đổi trả và freeship không?")
                .build();

        ChatMessageResponse response = chatbotService.processMessage(request, null);

        assertNotNull(response);
        assertEquals("STORE_POLICY", response.getIntent());
        assertTrue(response.getReply().contains("500.000đ"));
        assertTrue(response.getReply().contains("7 ngày"));
    }

    @Test
    void tcChatbot03_orderInquiry_authenticatedUser_shouldGuideToOrders() {
        ChatMessageRequest request = ChatMessageRequest.builder()
                .message("Kiểm tra đơn hàng của tôi với")
                .build();

        ChatMessageResponse response = chatbotService.processMessage(request, "user-123-uuid");

        assertNotNull(response);
        assertEquals("ORDER_TRACKING", response.getIntent());
        assertTrue(response.getReply().contains("Lịch sử đơn hàng"));
    }

    @Test
    void tcChatbot04_productInquiry_shouldReturnMatchingProducts() {
        when(productRepository.searchActiveByKeywordOrSlug(eq("gundam"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(mockProduct)));

        ChatMessageRequest request = ChatMessageRequest.builder()
                .message("Tìm cho tôi mô hình gundam đẹp")
                .build();

        ChatMessageResponse response = chatbotService.processMessage(request, null);

        assertNotNull(response);
        assertEquals("PRODUCT_INQUIRY", response.getIntent());
        assertEquals(1, response.getSuggestions().size());
        assertEquals("RG 1/144 Gundam Epyon", response.getSuggestions().get(0).getName());
    }
}
