package com.example.order.service;

import com.example.order.dto.CheckoutRequest;
import com.example.order.dto.CreateOrderRequest;
import com.example.order.dto.OrderResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * Service interface for Order management
 */
public interface OrderService {
    OrderResponse createOrder(String userId, CreateOrderRequest request);
    OrderResponse checkout(CheckoutRequest request);
    OrderResponse getOrderById(String orderId);
    Page<OrderResponse> getMyOrders(Pageable pageable);
    Page<OrderResponse> getOrders(Pageable pageable);
    List<OrderResponse> getUserOrders(String userId);
    Page<OrderResponse> getUserOrdersByStatusPaged(String userId, String status, Pageable pageable);
    Page<OrderResponse> getUserOrdersPaged(String userId, Pageable pageable);
    Page<OrderResponse> getOrdersByStatus(String status, Pageable pageable);
    OrderResponse updateOrderStatus(String orderId, String status);
    OrderResponse cancelOrder(String orderId);
    OrderResponse confirmOrderReceived(String orderId);
    OrderResponse requestReturn(String orderId, com.example.order.dto.ReturnOrderRequest request);
    OrderResponse approveReturn(String orderId, String staffNote);
    OrderResponse rejectReturn(String orderId, String staffNote);
    void deleteOrder(String orderId);
}

