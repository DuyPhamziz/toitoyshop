package com.example.email.service;

public interface EmailService {
    void sendPasswordResetEmail(String toEmail, String token);
    void sendOrderConfirmationEmail(String toEmail, Long orderId, Double totalAmount);
    void sendHtmlEmail(String toEmail, String subject, String htmlContent);

    /** Gửi email cập nhật trạng thái đơn hàng */
    void sendOrderStatusUpdateEmail(String toEmail, String orderId, String newStatus, String orderTotal);

    /** Gửi email thông báo hoàn tiền vào ví */
    void sendRefundNotificationEmail(String toEmail, String orderId, String refundAmount);
}
