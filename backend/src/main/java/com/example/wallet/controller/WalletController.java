package com.example.wallet.controller;

import com.example.common.dto.ApiResponse;
import com.example.exception.BusinessException;
import com.example.security.AccessControlService;
import com.example.wallet.dto.WalletResponse;
import com.example.wallet.dto.WalletTransactionResponse;
import com.example.wallet.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * REST API Controller for Wallet management.
 * Customer: xem ví, xem lịch sử giao dịch.
 * Refund logic được trigger tự động từ OrderService khi hủy/trả hàng.
 */
@RestController
@RequestMapping("/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;
    private final AccessControlService accessControlService;

    /**
     * Lấy thông tin ví của user hiện tại.
     * Tự động tạo ví nếu chưa có.
     */
    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<WalletResponse>> getMyWallet() {
        UUID userId = requireAuthenticatedUserId();
        WalletResponse response = walletService.getOrCreateWallet(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * Lấy lịch sử giao dịch ví của user hiện tại.
     */
    @GetMapping("/transactions")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Page<WalletTransactionResponse>>> getMyTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        UUID userId = requireAuthenticatedUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<WalletTransactionResponse> response = walletService.getTransactionHistory(userId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    private UUID requireAuthenticatedUserId() {
        UUID userId = accessControlService.getCurrentUserId();
        if (userId == null) {
            throw new BusinessException("UNAUTHORIZED", "Không thể xác thực người dùng. Vui lòng đăng nhập lại.");
        }
        return userId;
    }
}
