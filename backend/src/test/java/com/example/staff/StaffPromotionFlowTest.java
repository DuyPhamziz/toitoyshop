package com.example.staff;

import com.example.promotion.dto.VoucherValidationRequest;
import com.example.promotion.entity.Promotion;
import com.example.promotion.repository.PromotionProductRepository;
import com.example.promotion.repository.PromotionRepository;
import com.example.promotion.service.PromotionServiceImpl;
import com.example.product.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StaffPromotionFlowTest {

    @Mock
    private PromotionRepository promotionRepository;
    @Mock
    private PromotionProductRepository promotionProductRepository;
    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private PromotionServiceImpl promotionService;

    @Test
    void tcNv04_create20PercentPromotion_shouldValidateDiscountCorrectly() {
        Promotion promo = Promotion.builder()
                .id(UUID.randomUUID())
                .name("Summer Sale")
                .code("SALE20")
                .type(Promotion.Type.PERCENT)
                .percent(20)
                .startTime(LocalDateTime.now().minusDays(1))
                .endTime(LocalDateTime.now().plusDays(5))
                .isActive(true)
                .maxUsage(100)
                .currentUsage(1)
                .minOrderAmount(BigDecimal.valueOf(100000))
                .maxDiscountAmount(BigDecimal.valueOf(1000000))
                .build();

        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(promo));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
            .code("SALE20")
            .subtotal(500000.0)
            .build();

        Map<String, Object> result = promotionService.validateVoucher(request, UUID.randomUUID().toString());

        assertTrue(Boolean.TRUE.equals(result.get("valid")));
        assertEquals("PERCENT", result.get("type"));
        assertEquals(20, result.get("discountPercent"));
        assertEquals(100000, result.get("discountAmount"));
    }
}
