package com.example.email.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@toytoishop.com}")
    private String fromEmail;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Async
    @Override
    public void sendPasswordResetEmail(String toEmail, String token) {
        String resetLink = frontendUrl + "/reset-password?token=" + token + "&email=" + toEmail;
        String subject = "Khôi Phục Mật Khẩu - ToyToiShop";
        
        String htmlContent = """
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #e11d48; text-align: center;">ToyToiShop</h2>
                <h3 style="color: #1e293b;">Yêu cầu đặt lại mật khẩu</h3>
                <p>Xin chào,</p>
                <p>Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản liên kết với email này.</p>
                <p>Mã xác thực của bạn là: <strong style="font-size: 18px; color: #e11d48;">%s</strong></p>
                <p>Hoặc bạn có thể bấm vào nút bên dưới để tiến hành đổi mật khẩu mới (có hiệu lực trong 15 phút):</p>
                <div style="text-align: center; margin: 25px 0;">
                    <a href="%s" style="background-color: #e11d48; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Đặt Lại Mật Khẩu</a>
                </div>
                <p style="font-size: 12px; color: #64748b;">Nếu bạn không yêu cầu hành động này, vui lòng bỏ qua email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">ToyToiShop - Thới giới đồ chơi & Anime Collectibles</p>
            </div>
            """.formatted(token, resetLink);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendOrderConfirmationEmail(String toEmail, Long orderId, Double totalAmount) {
        String subject = "Xác Nhận Đơn Hàng #" + orderId + " - ToyToiShop";
        String formattedAmount = String.format("%,.0f VNĐ", totalAmount);
        
        String htmlContent = """
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #e11d48; text-align: center;">ToyToiShop</h2>
                <h3 style="color: #16a34a;">Đặt hàng thành công!</h3>
                <p>Xin chào,</p>
                <p>Cảm ơn bạn đã mua sắm tại <strong>ToyToiShop</strong>. Đơn hàng của bạn đã được khởi tạo thành công.</p>
                <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0;">
                    <p style="margin: 5px 0;"><strong>Mã đơn hàng:</strong> #%d</p>
                    <p style="margin: 5px 0;"><strong>Tổng thanh toán:</strong> <span style="color: #e11d48; font-weight: bold;">%s</span></p>
                </div>
                <p>Chúng tôi sẽ sớm đóng gói và giao hàng đến bạn.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">ToyToiShop - Thế giới đồ chơi & Anime Collectibles</p>
            </div>
            """.formatted(orderId, formattedAmount);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Override
    public void sendHtmlEmail(String toEmail, String subject, String htmlContent) {
        log.info("[EMAIL] Đang gửi email tới {}: {}", toEmail, subject);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("[EMAIL] Gửi email thành công tới {}", toEmail);
        } catch (Exception e) {
            log.warn("[EMAIL-FALLBACK] Không thể gửi mail qua SMTP server ({}), nội dung email:\n{}", e.getMessage(), htmlContent);
        }
    }

    @Async
    @Override
    public void sendOrderStatusUpdateEmail(String toEmail, String orderId, String newStatus, String orderTotal) {
        String statusVietnamese = translateStatus(newStatus);
        String subject = "Cập nhật đơn hàng #" + orderId.substring(0, Math.min(8, orderId.length())) + " - ToyToiShop";

        String htmlContent = """
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #e11d48; text-align: center;">ToyToiShop</h2>
                <h3 style="color: #1e293b;">Cập nhật trạng thái đơn hàng</h3>
                <p>Xin chào,</p>
                <p>Đơn hàng <strong>#%s</strong> của bạn đã được cập nhật trạng thái.</p>
                <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0;">
                    <p style="margin: 5px 0;"><strong>Trạng thái mới:</strong> <span style="color: #e11d48; font-weight: bold;">%s</span></p>
                    <p style="margin: 5px 0;"><strong>Tổng đơn hàng:</strong> %s</p>
                </div>
                <div style="text-align: center; margin: 25px 0;">
                    <a href="%s/orders" style="background-color: #e11d48; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Xem đơn hàng</a>
                </div>
                <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">ToyToiShop - Thế giới đồ chơi & Anime Collectibles</p>
            </div>
            """.formatted(orderId.substring(0, Math.min(8, orderId.length())), statusVietnamese, orderTotal, frontendUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    @Async
    @Override
    public void sendRefundNotificationEmail(String toEmail, String orderId, String refundAmount) {
        String shortId = orderId.substring(0, Math.min(8, orderId.length()));
        String subject = "Hoàn tiền đơn hàng #" + shortId + " - ToyToiShop";

        String htmlContent = """
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #e11d48; text-align: center;">ToyToiShop</h2>
                <h3 style="color: #16a34a;">Hoàn tiền thành công!</h3>
                <p>Xin chào,</p>
                <p>Chúng tôi đã hoàn tiền cho đơn hàng <strong>#%s</strong> vào ví ToyToiShop của bạn.</p>
                <div style="background-color: #f0fdf4; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #bbf7d0;">
                    <p style="margin: 5px 0; font-size: 18px; text-align: center;"><strong>Số tiền hoàn: <span style="color: #16a34a;">%s</span></strong></p>
                </div>
                <p>Số dư ví đã được cập nhật. Bạn có thể sử dụng số dư này cho các đơn hàng tiếp theo.</p>
                <div style="text-align: center; margin: 25px 0;">
                    <a href="%s/wallet" style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Xem ví của tôi</a>
                </div>
                <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">ToyToiShop - Thế giới đồ chơi & Anime Collectibles</p>
            </div>
            """.formatted(shortId, refundAmount, frontendUrl);

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    private String translateStatus(String status) {
        if (status == null) return "Không xác định";
        return switch (status.toUpperCase()) {
            case "PENDING" -> "Chờ xác nhận";
            case "PENDING_PAYMENT" -> "Chờ thanh toán";
            case "PAID" -> "Đã thanh toán";
            case "CONFIRMED" -> "Đã xác nhận";
            case "PROCESSING" -> "Đang xử lý";
            case "SHIPPED" -> "Đang giao hàng";
            case "DELIVERED" -> "Đã giao hàng";
            case "COMPLETED" -> "Hoàn thành";
            case "CANCELLED" -> "Đã hủy";
            case "RETURN_REQUESTED" -> "Yêu cầu trả hàng";
            case "RETURN_APPROVED" -> "Đã duyệt trả hàng";
            case "RETURN_REJECTED" -> "Từ chối trả hàng";
            case "REFUNDED" -> "Đã hoàn tiền";
            default -> status;
        };
    }
}

