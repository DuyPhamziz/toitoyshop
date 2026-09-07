package com.example.cart.service;

import com.example.cart.dto.AddToCartRequest;
import com.example.cart.dto.CartResponse;
import com.example.cart.dto.UpdateCartItemRequest;

public interface CartService {

    CartResponse addItem(AddToCartRequest request);

    CartResponse updateItem(UpdateCartItemRequest request);

    CartResponse removeItem(String userId, String variantId);

    CartResponse getCart(String userId);

    void clearCartByUserId(String userId);
}
