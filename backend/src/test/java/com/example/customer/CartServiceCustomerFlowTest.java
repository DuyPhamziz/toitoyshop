package com.example.customer;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.cart.dto.AddToCartRequest;
import com.example.cart.dto.CartResponse;
import com.example.cart.entity.Cart;
import com.example.cart.entity.CartItem;
import com.example.cart.entity.CartItemId;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.cart.service.CartServiceImpl;
import com.example.inventory.service.InventoryStockService;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductCostRepository;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.service.ProductService;
import com.example.security.AccessControlService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceCustomerFlowTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;
    @Mock
    private ProductImageRepository productImageRepository;
    @Mock
    private ProductCostRepository productCostRepository;
    @Mock
    private ProductService productService;
    @Mock
    private UserRepository userRepository;
    @Mock
    private InventoryStockService inventoryStockService;
    @Mock
    private AccessControlService accessControlService;

    @InjectMocks
    private CartServiceImpl cartService;

    private UUID userId;
    private UUID cartId;
    private UUID variantId;
    private Cart cart;
    private ProductVariant variant;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        cartId = UUID.randomUUID();
        variantId = UUID.randomUUID();

        cart = Cart.builder()
                .id(cartId)
                .user(User.builder().id(userId).build())
                .createdAt(OffsetDateTime.now())
                .build();

        Product product = Product.builder()
                .id(UUID.randomUUID())
                .name("Robot Toy")
                .isActive(true)
                .build();

        variant = ProductVariant.builder()
                .id(variantId)
                .product(product)
                .price(BigDecimal.valueOf(100000))
                .isActive(true)
                .color("Red")
                .size("M")
                .version("V1")
                .build();

        when(accessControlService.getCurrentUserId()).thenReturn(userId);
        when(accessControlService.isCurrentUser(userId)).thenReturn(true);
        when(cartRepository.findByUserId(userId)).thenReturn(Optional.of(cart));
        when(productVariantRepository.findById(variantId)).thenReturn(Optional.of(variant));
        when(productImageRepository.findFirstByVariantIdOrderByIdAsc(variantId)).thenReturn(Optional.empty());
        when(inventoryStockService.getAvailableStock(variantId)).thenReturn(10);
        doNothing().when(inventoryStockService).ensureInStock(any(UUID.class), any(Integer.class));
    }

    @Test
    void tcKh05_addAndRemoveItem_shouldUpdateCartQuantityCorrectly() {
                AtomicReference<CartItem> persistedItem = new AtomicReference<>();

        when(cartItemRepository.findByCartIdAndVariantId(cartId, variantId))
                .thenReturn(Optional.empty())
                                .thenAnswer(invocation -> Optional.ofNullable(persistedItem.get()));

                when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> {
                        CartItem saved = invocation.getArgument(0);
                        persistedItem.set(saved);
                        return saved;
                });
        when(cartItemRepository.findDetailedByCartId(cartId))
                .thenAnswer(invocation -> {
                                        CartItem current = persistedItem.get();
                                        if (current != null && current.getQuantity() > 0) {
                                                return List.of(current);
                    }
                    return List.of();
                });
                doAnswer(invocation -> {
                        persistedItem.set(null);
                        return null;
                }).when(cartItemRepository).delete(any(CartItem.class));

        AddToCartRequest addRequest = new AddToCartRequest();
        addRequest.setVariantId(variantId.toString());
        addRequest.setQuantity(2);

        CartResponse afterAdd = cartService.addItem(addRequest);
        assertEquals(1, afterAdd.getItems().size());
        assertEquals(2, afterAdd.getItems().get(0).getQuantity());

        CartResponse afterRemove = cartService.removeItem(userId.toString(), variantId.toString());
        assertEquals(0, afterRemove.getItems().size());
                verify(cartItemRepository).delete(any(CartItem.class));
    }
}
