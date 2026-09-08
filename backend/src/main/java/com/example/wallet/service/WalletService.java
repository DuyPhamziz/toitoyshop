package com.example.wallet.service;

import com.example.wallet.dto.WalletResponse;
import com.example.wallet.dto.WalletTransactionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Wallet service — quản lý ví người dùng, hoàn tiền, lịch sử giao dịch.
 */
public interface WalletService {

    /**
     * Lấy hoặc tạo ví cho user.
     */
    WalletResponse getOrCreateWallet(UUID userId);

    /**
     * Lấy thông tin ví hiện tại của user.
     */
    WalletResponse getWalletByUserId(UUID userId);

    /**
     * Hoàn tiền vào ví khi hủy đơn hàng đã thanh toán VNPay.
     * Idempotent: nếu đã refund cho orderId rồi thì bỏ qua.
     */
    WalletTransactionResponse refundOrder(UUID userId, UUID orderId, BigDecimal amount, String description);

    /**
     * Hoàn tiền vào ví khi trả hàng được duyệt.
     * Idempotent: nếu đã refund cho orderId rồi thì bỏ qua.
     */
    WalletTransactionResponse refundReturn(UUID userId, UUID orderId, BigDecimal amount, String description);

    /**
     * Lấy lịch sử giao dịch ví.
     */
    Page<WalletTransactionResponse> getTransactionHistory(UUID userId, Pageable pageable);
}
