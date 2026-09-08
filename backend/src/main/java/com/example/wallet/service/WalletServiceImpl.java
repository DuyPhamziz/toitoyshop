package com.example.wallet.service;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.common.util.VmFormatUtils;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.wallet.dto.WalletResponse;
import com.example.wallet.dto.WalletTransactionResponse;
import com.example.wallet.entity.Wallet;
import com.example.wallet.entity.WalletTransaction;
import com.example.wallet.repository.WalletRepository;
import com.example.wallet.repository.WalletTransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class WalletServiceImpl implements WalletService {

    private static final String TYPE_REFUND_ORDER = "REFUND_ORDER";
    private static final String TYPE_REFUND_RETURN = "REFUND_RETURN";

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final UserRepository userRepository;

    @Override
    public WalletResponse getOrCreateWallet(UUID userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseGet(() -> createWalletForUser(userId));
        return mapToResponse(wallet);
    }

    @Override
    @Transactional(readOnly = true)
    public WalletResponse getWalletByUserId(UUID userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", userId.toString()));
        return mapToResponse(wallet);
    }

    @Override
    public WalletTransactionResponse refundOrder(UUID userId, UUID orderId, BigDecimal amount, String description) {
        return processRefund(userId, orderId, amount, description, TYPE_REFUND_ORDER);
    }

    @Override
    public WalletTransactionResponse refundReturn(UUID userId, UUID orderId, BigDecimal amount, String description) {
        return processRefund(userId, orderId, amount, description, TYPE_REFUND_RETURN);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WalletTransactionResponse> getTransactionHistory(UUID userId, Pageable pageable) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", userId.toString()));
        return walletTransactionRepository.findByWalletIdOrderByCreatedAtDesc(wallet.getId(), pageable)
                .map(this::mapTxToResponse);
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private WalletTransactionResponse processRefund(UUID userId, UUID orderId, BigDecimal amount, String description, String type) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("INVALID_REFUND_AMOUNT", "Số tiền hoàn phải lớn hơn 0");
        }

        // Idempotency: kiểm tra đã refund cho order này chưa
        if (walletTransactionRepository.existsByReferenceIdAndType(orderId, type)) {
            log.info("Refund already processed for order {} type {}, skipping", orderId, type);
            WalletTransaction existing = walletTransactionRepository.findByReferenceId(orderId).stream()
                    .filter(tx -> type.equals(tx.getType()))
                    .findFirst()
                    .orElse(null);
            if (existing != null) {
                return mapTxToResponse(existing);
            }
        }

        // Lấy hoặc tạo ví (pessimistic lock)
        Wallet wallet = walletRepository.findByUserIdForUpdate(userId)
                .orElseGet(() -> createWalletForUser(userId));

        // Cộng tiền vào ví
        wallet.setBalance(wallet.getBalance().add(amount));
        walletRepository.save(wallet);

        // Ghi lại giao dịch
        WalletTransaction transaction = WalletTransaction.builder()
                .wallet(wallet)
                .amount(amount)
                .type(type)
                .referenceId(orderId)
                .description(description)
                .build();
        WalletTransaction saved = walletTransactionRepository.save(transaction);

        log.info("Refund {} of {} processed for user {} order {}", type, amount, userId, orderId);
        return mapTxToResponse(saved);
    }

    private Wallet createWalletForUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString()));
        Wallet wallet = Wallet.builder()
                .user(user)
                .balance(BigDecimal.ZERO)
                .frozenBalance(BigDecimal.ZERO)
                .build();
        return walletRepository.save(wallet);
    }

    private WalletResponse mapToResponse(Wallet wallet) {
        return WalletResponse.builder()
                .id(wallet.getId())
                .userId(wallet.getUser().getId())
                .balance(wallet.getBalance())
                .frozenBalance(wallet.getFrozenBalance())
                .balanceFormatted(VmFormatUtils.formatVndSymbol(wallet.getBalance()))
                .updatedAt(wallet.getUpdatedAt() != null ? wallet.getUpdatedAt().toString() : null)
                .build();
    }

    private WalletTransactionResponse mapTxToResponse(WalletTransaction tx) {
        return WalletTransactionResponse.builder()
                .id(tx.getId())
                .amount(tx.getAmount())
                .type(tx.getType())
                .referenceId(tx.getReferenceId())
                .description(tx.getDescription())
                .amountFormatted(VmFormatUtils.formatVndSymbol(tx.getAmount()))
                .createdAt(tx.getCreatedAt() != null ? tx.getCreatedAt().toString() : null)
                .build();
    }
}
