package com.example.cart.controller;

import com.example.cart.dto.AddToCartRequest;
import com.example.cart.dto.CartResponse;
import com.example.cart.dto.UpdateCartItemRequest;
import com.example.cart.service.CartService;
import com.example.common.dto.ApiResponse;
import com.example.exception.BusinessException;
import com.example.security.AccessControlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService cartService;
    private final AccessControlService accessControlService;

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @Valid @RequestBody AddToCartRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Added to cart", cartService.addItem(request)));
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<CartResponse>> updateCart(
            @Valid @RequestBody UpdateCartItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Cart updated", cartService.updateItem(request)));
    }

    @DeleteMapping("/item/{variantId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeCartItem(
            @PathVariable String variantId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String userId = requireAuthenticatedUserId().toString();
        return ResponseEntity.ok(ApiResponse.success("Item removed", cartService.removeItem(userId, variantId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @AuthenticationPrincipal UserDetails userDetails) {
        String userId = requireAuthenticatedUserId().toString();
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(userId)));
    }

    private UUID requireAuthenticatedUserId() {
        UUID userId = accessControlService.getCurrentUserId();
        if (userId == null) {
            throw new BusinessException("UNAUTHORIZED", "Không thể xác thực người dùng. Vui lòng đăng nhập lại.");
        }
        return userId;
    }
}
