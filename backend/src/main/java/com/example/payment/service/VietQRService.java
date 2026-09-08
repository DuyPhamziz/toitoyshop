package com.example.payment.service;

import lombok.Builder;
import lombok.Data;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class VietQRService {

    @Value("${app.payment.vietqr.bank-id:MBBank}")
    private String bankId;

    @Value("${app.payment.vietqr.account-no:0399888999}")
    private String accountNo;

    @Value("${app.payment.vietqr.account-name:TOYTOISHOP ENTERPRISE}")
    private String accountName;

    @Data
    @Builder
    public static class VietQRInfoResponse {
        private String qrImageUrl;
        private String bankId;
        private String accountNo;
        private String accountName;
        private Double amount;
        private String orderCode;
        private String description;
    }

    public VietQRInfoResponse generateQR(Long orderId, Double amount) {
        String orderCode = "TTS" + orderId;
        String description = "THANH TOAN DON HANG " + orderCode;
        
        long integerAmount = Math.round(amount);

        // Build official VietQR quick link format (img.vietqr.io)
        String qrImageUrl = String.format(
                "https://img.vietqr.io/image/%s-%s-compact2.png?amount=%d&addInfo=%s&accountName=%s",
                bankId,
                accountNo,
                integerAmount,
                URLEncoder.encode(description, StandardCharsets.UTF_8),
                URLEncoder.encode(accountName, StandardCharsets.UTF_8)
        );

        return VietQRInfoResponse.builder()
                .qrImageUrl(qrImageUrl)
                .bankId(bankId)
                .accountNo(accountNo)
                .accountName(accountName)
                .amount(amount)
                .orderCode(orderCode)
                .description(description)
                .build();
    }
}
