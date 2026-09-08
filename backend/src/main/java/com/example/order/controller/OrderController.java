package com.example.order.controller;

import com.example.common.dto.ApiResponse;
import com.example.order.dto.CheckoutRequest;
import com.example.order.dto.CreateOrderRequest;
import com.example.order.dto.OrderResponse;
import com.example.order.dto.UpdateOrderStatusRequest;
import com.example.order.service.OrderService;
import com.example.exception.BusinessException;
import com.example.security.AccessControlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.List;

/**
 * REST API Controller for Order management
 * SECURITY FIX: All user-specific operations now use authenticated principal
 */
@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final AccessControlService accessControlService;

    /**
     * SECURITY FIX: User ID from authenticated principal, not request header
     */
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreateOrderRequest request) {
        String userId = requireAuthenticatedUserId().toString();
        OrderResponse response = orderService.createOrder(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Order created successfully", response));
    }

    @PostMapping("/checkout")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CheckoutRequest request) {
        // Verify ownership before checkout
        if (!accessControlService.canAccessOrderUserId(request.getUserId())) {
            throw new org.springframework.security.access.AccessDeniedException(
                "Customers can only checkout for themselves");
        }
        OrderResponse response = orderService.checkout(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Checkout completed", response));
    }

    @GetMapping("/{orderId}")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            @PathVariable String orderId) {
        OrderResponse response = orderService.getOrderById(orderId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * SECURITY FIX: Requires ownership or staff role
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getUserOrders(
            @PathVariable String userId) {
        if (!accessControlService.canAccessOrderUserId(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied to this user's orders");
        }
        List<OrderResponse> response = orderService.getUserOrders(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/user/{userId}/paged")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getUserOrdersPaged(
            @PathVariable String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (!accessControlService.canAccessOrderUserId(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied to this user's orders");
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<OrderResponse> response = orderService.getUserOrdersPaged(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getMyOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        String userId = requireAuthenticatedUserId().toString();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<OrderResponse> response = (status == null || status.isBlank())
                ? orderService.getUserOrdersPaged(userId, pageable)
                : orderService.getUserOrdersByStatusPaged(userId, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    private UUID requireAuthenticatedUserId() {
        UUID userId = accessControlService.getCurrentUserId();
        if (userId == null) {
            throw new BusinessException("UNAUTHORIZED", "Không thể xác thực người dùng. Vui lòng đăng nhập lại.");
        }
        return userId;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getAllOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<OrderResponse> response = (status == null || status.isBlank())
            ? orderService.getOrders(pageable)
                : orderService.getOrdersByStatus(status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getOrdersByStatus(
            @PathVariable String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<OrderResponse> response = orderService.getOrdersByStatus(status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/{orderId}/status/{status}")
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable String orderId,
            @PathVariable String status) {
        OrderResponse response = orderService.updateOrderStatus(orderId, status);
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", response));
    }

    @PutMapping("/{orderId}/status")
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatusByBody(
            @PathVariable String orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        OrderResponse response = orderService.updateOrderStatus(orderId, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", response));
    }

    @PostMapping("/{orderId}/confirm-received")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> confirmOrderReceived(
            @PathVariable String orderId) {
        OrderResponse response = orderService.confirmOrderReceived(orderId);
        return ResponseEntity.ok(ApiResponse.success("Order confirmed as received", response));
    }

    /**
     * Customer-initiated order cancellation.
     * Allowed only for orders that have not yet shipped.
     */
    @PostMapping("/{orderId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @PathVariable String orderId) {
        OrderResponse response = orderService.cancelOrder(orderId);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", response));
    }

    @PostMapping("/{orderId}/return")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> requestReturn(
            @PathVariable String orderId,
            @Valid @RequestBody com.example.order.dto.ReturnOrderRequest request) {
        OrderResponse response = orderService.requestReturn(orderId, request);
        return ResponseEntity.ok(ApiResponse.success("Yêu cầu trả hàng đã được ghi nhận", response));
    }

    @PostMapping("/{orderId}/return/approve")
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> approveReturn(
            @PathVariable String orderId,
            @RequestParam(required = false) String staffNote) {
        OrderResponse response = orderService.approveReturn(orderId, staffNote);
        return ResponseEntity.ok(ApiResponse.success("Đã duyệt trả hàng và hoàn tiền", response));
    }

    @PostMapping("/{orderId}/return/reject")
    @PreAuthorize("hasAnyRole('STAFF','MODERATOR','ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> rejectReturn(
            @PathVariable String orderId,
            @RequestParam(required = false) String staffNote) {
        OrderResponse response = orderService.rejectReturn(orderId, staffNote);
        return ResponseEntity.ok(ApiResponse.success("Đã từ chối yêu cầu trả hàng", response));
    }


    @DeleteMapping("/{orderId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(
            @PathVariable String orderId) {
        orderService.deleteOrder(orderId);
        return ResponseEntity.ok(ApiResponse.success("Order deleted successfully", null));
    }
}
