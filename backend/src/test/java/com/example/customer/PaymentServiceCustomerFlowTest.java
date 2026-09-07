package com.example.customer;

import com.example.auth.entity.User;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.inventory.service.InventoryStockService;
import com.example.order.entity.Order;
import com.example.order.entity.OrderItem;
import com.example.order.entity.Payment;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentRepository;
import com.example.payment.config.VnPayConfig;
import com.example.payment.service.PaymentServiceImpl;
import com.example.payment.util.VnPayUtil;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceCustomerFlowTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private InventoryStockService inventoryStockService;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private VnPayConfig vnPayConfig;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    private String secret;
    private String frontendUrl;

    @BeforeEach
    void setUp() {
        secret = "vnpay_test_secret";
        frontendUrl = "http://localhost:5173/payment-result";
        when(vnPayConfig.getHashSecret()).thenReturn(secret);
        when(vnPayConfig.getFrontendReturnUrl()).thenReturn(frontendUrl);
    }

    @Test
    void tcKh06_vnpaySuccess_shouldSetOrderPaid() {
        UUID orderId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        Order order = Order.builder()
                .id(orderId)
                .status("PENDING_PAYMENT")
                .total(BigDecimal.valueOf(500000))
                .user(User.builder().id(userId).build())
                .build();

        Payment payment = Payment.builder()
                .order(order)
                .status("PENDING")
                .transactionRef("TXN_SUCCESS_01")
                .amount(BigDecimal.valueOf(500000))
                .build();

        OrderItem orderItem = OrderItem.builder()
                .order(order)
                .variant(ProductVariant.builder().id(variantId).product(Product.builder().build()).build())
                .quantity(2)
                .price(BigDecimal.valueOf(250000))
                .build();

        when(paymentRepository.findByTransactionRef("TXN_SUCCESS_01")).thenReturn(Optional.of(payment));
        when(orderItemRepository.findByOrderId(orderId)).thenReturn(List.of(orderItem));

        String redirect = paymentService.handleVnPayReturn(signedParams("TXN_SUCCESS_01", "00"));

        assertEquals("SUCCESS", payment.getStatus());
        assertEquals("PAID", order.getStatus());
        assertTrue(redirect.contains("success=true"));
        verify(inventoryStockService).commitReservedStock(variantId, 2);
        verify(inventoryStockService, never()).releaseReservedStock(any(UUID.class), any(Integer.class));
    }

    @Test
    void tcKh07_vnpayCancelled_shouldKeepOrderPendingPayment() {
        UUID orderId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        Order order = Order.builder()
                .id(orderId)
                .status("PENDING_PAYMENT")
                .total(BigDecimal.valueOf(300000))
                .user(User.builder().id(UUID.randomUUID()).build())
                .build();

        Payment payment = Payment.builder()
                .order(order)
                .status("PENDING")
                .transactionRef("TXN_FAIL_01")
                .amount(BigDecimal.valueOf(300000))
                .build();

        OrderItem orderItem = OrderItem.builder()
                .order(order)
                .variant(ProductVariant.builder().id(variantId).product(Product.builder().build()).build())
                .quantity(1)
                .price(BigDecimal.valueOf(300000))
                .build();

        when(paymentRepository.findByTransactionRef("TXN_FAIL_01")).thenReturn(Optional.of(payment));
        when(orderItemRepository.findByOrderId(orderId)).thenReturn(List.of(orderItem));

        String redirect = paymentService.handleVnPayReturn(signedParams("TXN_FAIL_01", "24"));

        assertEquals("FAILED", payment.getStatus());
        assertEquals("PENDING_PAYMENT", order.getStatus());
        assertTrue(redirect.contains("success=false"));
        verify(inventoryStockService).releaseReservedStock(variantId, 1);
        verify(inventoryStockService, never()).commitReservedStock(any(UUID.class), any(Integer.class));
    }

    @Test
    void tcKh08_vnpayAmountMismatch_shouldFailAndReleaseStock() {
        UUID orderId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        Order order = Order.builder()
                .id(orderId)
                .status("PENDING_PAYMENT")
                .total(BigDecimal.valueOf(500000))
                .user(User.builder().id(UUID.randomUUID()).build())
                .build();

        Payment payment = Payment.builder()
                .order(order)
                .status("PENDING")
                .transactionRef("TXN_TAMPER_01")
                .amount(BigDecimal.valueOf(500000))
                .build();

        OrderItem orderItem = OrderItem.builder()
                .order(order)
                .variant(ProductVariant.builder().id(variantId).product(Product.builder().build()).build())
                .quantity(2)
                .price(BigDecimal.valueOf(250000))
                .build();

        when(paymentRepository.findByTransactionRef("TXN_TAMPER_01")).thenReturn(Optional.of(payment));
        when(orderItemRepository.findByOrderId(orderId)).thenReturn(List.of(orderItem));

        // Attempted attack: order is 500,000 VND but callback sends 10,000 VND
        String redirect = paymentService.handleVnPayReturn(signedParams("TXN_TAMPER_01", "00", 10000L));

        assertEquals("FAILED", payment.getStatus());
        assertEquals("PENDING_PAYMENT", order.getStatus());
        assertTrue(redirect.contains("AMOUNT_MISMATCH"));
        verify(inventoryStockService).releaseReservedStock(variantId, 2);
        verify(inventoryStockService, never()).commitReservedStock(any(UUID.class), any(Integer.class));
    }

    private Map<String, String> signedParams(String txnRef, String responseCode) {
        return signedParams(txnRef, responseCode, null);
    }

    private Map<String, String> signedParams(String txnRef, String responseCode, Long amountInVnd) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_ResponseCode", responseCode);
        if (amountInVnd != null) {
            params.put("vnp_Amount", String.valueOf(amountInVnd * 100));
        }

        String query = VnPayUtil.buildPaymentUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html", params, secret);
        String rawQuery = query.substring(query.indexOf('?') + 1);

        Map<String, String> parsed = Arrays.stream(rawQuery.split("&"))
                .map(pair -> pair.split("=", 2))
                .collect(Collectors.toMap(
                        pair -> URLDecoder.decode(pair[0], StandardCharsets.US_ASCII),
                        pair -> pair.length > 1 ? URLDecoder.decode(pair[1], StandardCharsets.US_ASCII) : "",
                        (a, b) -> b,
                        LinkedHashMap::new
                ));
        return parsed;
    }
}
