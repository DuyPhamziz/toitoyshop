package com.example.cart.service;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.cart.dto.AddToCartRequest;
import com.example.cart.dto.CartItemResponse;
import com.example.cart.dto.CartResponse;
import com.example.cart.dto.UpdateCartItemRequest;
import com.example.cart.entity.Cart;
import com.example.cart.entity.CartItem;
import com.example.cart.entity.CartItemId;
import com.example.cart.repository.CartItemRepository;
import com.example.cart.repository.CartRepository;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.inventory.service.InventoryStockService;
import com.example.product.entity.ProductImage;
import com.example.product.entity.ProductVariant;
import com.example.product.entity.ProductCost;
import com.example.product.dto.ProductResponse;
import com.example.product.repository.ProductCostRepository;
import com.example.product.repository.ProductImageRepository;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.service.ProductService;
import com.example.security.AccessControlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductCostRepository productCostRepository;
    private final ProductService productService;
    private final UserRepository userRepository;
    private final InventoryStockService inventoryStockService;
    private final AccessControlService accessControlService;

    @Override
    public CartResponse addItem(AddToCartRequest request) {
        UUID userId = resolveUserId(request.getUserId());
        int quantity = request.getQuantity() == null ? 1 : request.getQuantity();
        UUID variantId = parseUuid(request.getVariantId(), "variantId");

        ProductVariant variant = loadPurchasableVariant(variantId);
        ensureStockOrThrow(variantId, quantity);

        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variantId)
                .orElseGet(() -> CartItem.builder()
                        .id(new CartItemId(cart.getId(), variantId))
                        .cart(cart)
                        .variant(variant)
                        .quantity(0)
                        .addedAt(OffsetDateTime.now())
                        .build());

        int nextQuantity = item.getQuantity() + quantity;
        ensureStockOrThrow(variantId, nextQuantity);
        item.setQuantity(nextQuantity);
        cartItemRepository.save(item);
        return buildCartResponse(cart.getId());
    }

    @Override
    public CartResponse updateItem(UpdateCartItemRequest request) {
        UUID userId = resolveUserId(request.getUserId());
        UUID variantId = parseUuid(request.getVariantId(), "variantId");
        Cart cart = getOrCreateCart(userId);

        CartItem item = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item", "variantId", request.getVariantId()));

        Integer quantity = request.getQuantity();
        if (quantity == null || quantity <= 0) {
            cartItemRepository.delete(item);
            return buildCartResponse(cart.getId());
        }

        loadPurchasableVariant(variantId);
        ensureStockOrThrow(variantId, quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return buildCartResponse(cart.getId());
    }

    @Override
    public CartResponse removeItem(String userId, String variantId) {
        UUID resolvedUserId = resolveUserId(userId);
        UUID resolvedVariantId = parseUuid(variantId, "variantId");
        Cart cart = getOrCreateCart(resolvedUserId);

        cartItemRepository.findByCartIdAndVariantId(cart.getId(), resolvedVariantId)
                .ifPresent(cartItemRepository::delete);
        return buildCartResponse(cart.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponse getCart(String userId) {
        UUID resolvedUserId = resolveUserId(userId);
        Cart cart = cartRepository.findByUserId(resolvedUserId)
                .orElse(null);
        if (cart == null) {
            return CartResponse.builder().items(List.of()).total(BigDecimal.ZERO).build();
        }
        return buildCartResponse(cart.getId());
    }

    @Override
    public void clearCartByUserId(String userId) {
        UUID resolvedUserId = resolveUserId(userId);
        cartRepository.findByUserId(resolvedUserId)
                .ifPresent(cart -> cartItemRepository.deleteByCartId(cart.getId()));
    }

    private Cart getOrCreateCart(UUID userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString()));
                    return cartRepository.save(Cart.builder().user(user).createdAt(OffsetDateTime.now()).build());
                });
    }

    private ProductVariant loadPurchasableVariant(UUID variantId) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new BusinessException("INVALID_VARIANT", "Variant does not exist"));

        boolean inactiveVariant = variant.getIsActive() == null || !variant.getIsActive();
        boolean inactiveProduct = variant.getProduct() == null || variant.getProduct().getIsActive() == null || !variant.getProduct().getIsActive();
        if (inactiveVariant || inactiveProduct) {
            throw new BusinessException("INVALID_VARIANT", "Variant is not available for purchase");
        }

        int available = inventoryStockService.getAvailableStock(variantId);
        if (available <= 0) {
            throw new BusinessException("OUT_OF_STOCK", "Variant is out of stock");
        }

        return variant;
    }

    private CartResponse buildCartResponse(UUID cartId) {
        List<CartItemResponse> items = cartItemRepository.findDetailedByCartId(cartId).stream()
                .map(item -> {
                    ProductVariant variant = item.getVariant();
                    if (variant == null || variant.getProduct() == null) {
                        return null;
                    }
                    BigDecimal price = resolveUnitPrice(variant);
                    String variantInfo = String.join(" / ",
                            valueOrDash(variant.getColor()),
                            valueOrDash(variant.getSize()),
                            valueOrDash(variant.getVersion()));
                    String image = productImageRepository.findFirstByVariantIdOrderByIdAsc(variant.getId())
                            .map(ProductImage::getUrl)
                            .orElse(null);

                    return CartItemResponse.builder()
                            .productId(variant.getProduct().getId().toString())
                            .productName(variant.getProduct().getName())
                            .image(image)
                            .variantId(variant.getId().toString())
                            .variantInfo(variantInfo)
                            .price(price)
                            .quantity(item.getQuantity())
                            .stockQuantity(inventoryStockService.getAvailableStock(variant.getId()))
                            .subtotal(price.multiply(BigDecimal.valueOf(item.getQuantity())))
                            .build();
                })
                .filter(Objects::nonNull)
                .toList();

        BigDecimal total = items.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CartResponse.builder()
                .items(items)
                .total(total)
                .build();
    }

    private BigDecimal resolveUnitPrice(ProductVariant variant) {
        if (variant == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal directPrice = firstPositive(variant.getSalePrice(), variant.getPrice());
        if (directPrice != null) {
            return directPrice;
        }

        ProductCost latestCost = productCostRepository
                .findTopByVariantIdOrderByCreatedAtDescIdDesc(variant.getId())
                .orElse(null);

        if (latestCost != null) {
            BigDecimal fromCost = firstPositive(latestCost.getSalePrice());
            if (fromCost != null) {
                return fromCost;
            }
        }

        if (variant.getProduct() != null && variant.getProduct().getId() != null) {
            try {
                ProductResponse product = productService.getProductById(variant.getProduct().getId().toString());
                BigDecimal fromCatalog = firstPositive(product.getSalePrice(), product.getCurrentPrice(), product.getPrice());
                if (fromCatalog != null) {
                    return fromCatalog;
                }
            } catch (Exception ex) {
                log.warn("Failed to resolve cart item price for variant {}: {}", variant.getId(), ex.getMessage());
            }
        }

        return BigDecimal.ZERO;
    }

    private BigDecimal firstPositive(BigDecimal... prices) {
        if (prices == null) {
            return null;
        }

        for (BigDecimal price : prices) {
            if (price != null && price.compareTo(BigDecimal.ZERO) > 0) {
                return price;
            }
        }

        return null;
    }

    private UUID resolveUserId(String userId) {
        UUID currentUserId = accessControlService.getCurrentUserId();
        if (currentUserId == null) {
            throw new BusinessException("UNAUTHORIZED", "User authentication is required");
        }

        if (userId == null || userId.isBlank()) {
            return currentUserId;
        }

        UUID parsed = parseUuid(userId, "userId");
        if (!accessControlService.isCurrentUser(parsed)) {
            throw new BusinessException("FORBIDDEN", "You can only manage your own cart");
        }
        return parsed;
    }

    private UUID parseUuid(String raw, String fieldName) {
        try {
            return UUID.fromString(raw);
        } catch (Exception ex) {
            throw new IllegalArgumentException(fieldName + " must be a valid UUID");
        }
    }

    private String valueOrDash(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }

    private void ensureStockOrThrow(UUID variantId, int quantity) {
        try {
            inventoryStockService.ensureInStock(variantId, quantity);
        } catch (IllegalStateException ex) {
            throw new BusinessException("OUT_OF_STOCK", "Not enough inventory available");
        }
    }
}
