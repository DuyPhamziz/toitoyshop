package com.example.staff;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.cart.entity.Cart;
import com.example.cart.entity.CartItem;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.exception.BusinessException;
import com.example.inventory.service.InventoryStockService;
import com.example.notification.entity.Notification;
import com.example.notification.repository.NotificationRepository;
import com.example.order.dto.CheckoutRequest;
import com.example.order.dto.OrderResponse;
import com.example.order.entity.Order;
import com.example.order.entity.OrderItem;
import com.example.order.entity.PaymentMethod;
import com.example.order.repository.OrderItemRepository;
import com.example.order.repository.OrderRepository;
import com.example.order.repository.PaymentMethodRepository;
import com.example.order.repository.PaymentRepository;
import com.example.order.service.OrderServiceImpl;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductCostRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.service.ProductService;
import com.example.promotion.service.PromotionService;
import com.example.recommendation.service.EnhancedRecommendationService;
import com.example.recommendation.service.RecommendationMiningCoordinator;
import com.example.security.AccessControlService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StaffOrderFlowTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;
    @Mock
    private ProductCostRepository productCostRepository;
    @Mock
    private ProductService productService;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private PaymentMethodRepository paymentMethodRepository;
    @Mock
    private AccessControlService accessControlService;
    @Mock
    private InventoryStockService inventoryStockService;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private PromotionService promotionService;
    @Mock
    private EnhancedRecommendationService enhancedRecommendationService;
    @Mock
    private RecommendationMiningCoordinator recommendationMiningCoordinator;
    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private OrderServiceImpl orderService;

    @Test
    void tcNv03_processOrder_processingToShipped_shouldUpdateStatusAndSendNotification() {
        UUID orderId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();

        Order order = Order.builder()
                .id(orderId)
                .status("PROCESSING")
                .user(User.builder().id(userId).build())
                .build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(orderItemRepository.findByOrderId(orderId)).thenReturn(List.of());
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.updateOrderStatus(orderId.toString(), "SHIPPED");

        assertEquals("SHIPPED", response.getStatus());

        ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
        verify(notificationRepository).save(captor.capture());
        assertEquals("ORDER_STATUS", captor.getValue().getType());
        assertEquals(orderId, captor.getValue().getReferenceId());
    }

    @Test
    void tcNv06_outOfStock_shouldBlockOrderPlacement() {
        UUID userId = UUID.randomUUID();
        UUID cartId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        CheckoutRequest request = new CheckoutRequest();
        request.setUserId(userId.toString());
        request.setPaymentMethod("COD");
        request.setShippingAddress("HN");
        request.setShippingPhone("0901234567");
        request.setShippingName("Tester");
        request.setTotalAmount(BigDecimal.valueOf(100000));

        ProductVariant variant = ProductVariant.builder()
                .id(variantId)
                .isActive(true)
                .product(Product.builder().id(UUID.randomUUID()).isActive(true).build())
                .build();
        CartItem cartItem = CartItem.builder().variant(variant).quantity(1).build();

        when(accessControlService.isCurrentUser(userId)).thenReturn(true);
        when(cartRepository.findByUserId(userId)).thenReturn(Optional.of(Cart.builder().id(cartId).build()));
        when(cartItemRepository.findDetailedByCartId(cartId)).thenReturn(List.of(cartItem));

        org.mockito.Mockito.doThrow(new IllegalStateException("Insufficient"))
                .when(inventoryStockService).ensureInStock(variantId, 1);

        BusinessException ex = assertThrows(BusinessException.class, () -> orderService.checkout(request));
        assertEquals("OUT_OF_STOCK", ex.getCode());
    }

    @Test
    void tcNv07_cancelFaultyOrder_shouldSetCancelledStatus() {
        UUID orderId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID variantId = UUID.randomUUID();

        Order order = Order.builder()
                .id(orderId)
                .status("PROCESSING")
                .user(User.builder().id(userId).build())
                .build();
        OrderItem orderItem = OrderItem.builder()
                .order(order)
                .variant(ProductVariant.builder()
                        .id(variantId)
                        .product(Product.builder().id(UUID.randomUUID()).name("Toy").build())
                        .build())
                .quantity(2)
                .price(BigDecimal.valueOf(100000))
                .build();

        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderItemRepository.findByOrderId(orderId)).thenReturn(List.of(orderItem));
        when(paymentRepository.existsByOrderIdAndStatusIgnoreCase(orderId, "SUCCESS")).thenReturn(false);
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        doNothing().when(inventoryStockService).increaseStock(variantId, 2, null);
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.updateOrderStatus(orderId.toString(), "CANCELLED");

        assertEquals("CANCELLED", response.getStatus());
        verify(inventoryStockService).increaseStock(variantId, 2, null);
        verify(notificationRepository).save(any(Notification.class));
        verify(paymentMethodRepository, never()).save(any(PaymentMethod.class));
    }
}
