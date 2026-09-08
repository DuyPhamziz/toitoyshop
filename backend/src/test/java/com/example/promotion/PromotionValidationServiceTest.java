package com.example.promotion;

import com.example.exception.BusinessException;
import com.example.product.repository.ProductRepository;
import com.example.promotion.dto.VoucherValidationRequest;
import com.example.promotion.entity.Promotion;
import com.example.promotion.repository.PromotionProductRepository;
import com.example.promotion.repository.PromotionRepository;
import com.example.promotion.service.PromotionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PromotionValidationServiceTest {

    @Mock
    private PromotionRepository promotionRepository;
    @Mock
    private PromotionProductRepository promotionProductRepository;
    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private PromotionServiceImpl promotionService;

    private Promotion percentPromotion;

    @BeforeEach
    void setUp() {
        percentPromotion = Promotion.builder()
                .id(UUID.randomUUID())
                .name("Giam 20% don tu 200k")
                .code("SALE20")
                .type(Promotion.Type.PERCENT)
                .percent(20)
                .startTime(LocalDateTime.now().minusDays(1))
                .endTime(LocalDateTime.now().plusDays(5))
                .isActive(true)
                .maxUsage(100)
                .currentUsage(10)
                .minOrderAmount(BigDecimal.valueOf(200000))
                .maxDiscountAmount(BigDecimal.valueOf(50000))
                .build();
    }

    @Test
    void tcPromo01_validateVoucher_percentageWithMaxDiscount_success() {
        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(percentPromotion));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("SALE20")
                .subtotal(500000.0) // 20% of 500k = 100k, capped at 50k
                .build();

        Map<String, Object> result = promotionService.validateVoucher(request, null);

        assertTrue((Boolean) result.get("valid"));
        assertEquals("SALE20", result.get("code"));
        assertEquals(50000, result.get("discountAmount"));
        assertEquals(450000, result.get("finalPrice"));
    }

    @Test
    void tcPromo02_validateVoucher_expired_shouldThrowException() {
        percentPromotion.setEndTime(LocalDateTime.now().minusHours(2));
        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(percentPromotion));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("SALE20")
                .subtotal(300000.0)
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () ->
                promotionService.validateVoucher(request, null)
        );

        assertEquals("VOUCHER_EXPIRED", ex.getCode());
    }

    @Test
    void tcPromo03_validateVoucher_notStarted_shouldThrowException() {
        percentPromotion.setStartTime(LocalDateTime.now().plusDays(2));
        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(percentPromotion));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("SALE20")
                .subtotal(300000.0)
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () ->
                promotionService.validateVoucher(request, null)
        );

        assertEquals("VOUCHER_NOT_STARTED", ex.getCode());
    }

    @Test
    void tcPromo04_validateVoucher_exhausted_shouldThrowException() {
        percentPromotion.setMaxUsage(50);
        percentPromotion.setCurrentUsage(50);
        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(percentPromotion));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("SALE20")
                .subtotal(300000.0)
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () ->
                promotionService.validateVoucher(request, null)
        );

        assertEquals("VOUCHER_EXHAUSTED", ex.getCode());
    }

    @Test
    void tcPromo05_validateVoucher_minOrderNotMet_shouldThrowException() {
        when(promotionRepository.findByCodeIgnoreCase("SALE20")).thenReturn(Optional.of(percentPromotion));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("SALE20")
                .subtotal(150000.0) // min is 200,000
                .build();

        BusinessException ex = assertThrows(BusinessException.class, () ->
                promotionService.validateVoucher(request, null)
        );

        assertEquals("MIN_ORDER_NOT_MET", ex.getCode());
    }

    @Test
    void tcPromo06_validateVoucher_freeship_success() {
        Promotion freeshipPromo = Promotion.builder()
                .id(UUID.randomUUID())
                .name("Mien phi van chuyen")
                .code("FREESHIP")
                .type(Promotion.Type.FREESHIP)
                .startTime(LocalDateTime.now().minusDays(1))
                .endTime(LocalDateTime.now().plusDays(5))
                .isActive(true)
                .minOrderAmount(BigDecimal.valueOf(100000))
                .build();

        when(promotionRepository.findByCodeIgnoreCase("FREESHIP")).thenReturn(Optional.of(freeshipPromo));

        VoucherValidationRequest request = VoucherValidationRequest.builder()
                .code("FREESHIP")
                .subtotal(250000.0)
                .build();

        Map<String, Object> result = promotionService.validateVoucher(request, null);

        assertTrue((Boolean) result.get("valid"));
        assertEquals("FREESHIP", result.get("code"));
        assertEquals("FREESHIP", result.get("type"));
        assertEquals(25000, result.get("discountAmount"));
    }
}
