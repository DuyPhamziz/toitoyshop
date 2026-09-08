package com.example.chatbot.service;

import com.example.chatbot.dto.ChatMessageRequest;
import com.example.chatbot.dto.ChatMessageResponse;
import com.example.chatbot.dto.ChatProductSuggestion;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotServiceImpl implements ChatbotService {

    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public ChatMessageResponse processMessage(ChatMessageRequest request, String currentUserId) {
        String message = request.getMessage() != null ? request.getMessage().trim() : "";
        String lower = message.toLowerCase(Locale.ROOT);

        // 1. Chính sách shop (Ship, đổi trả, bảo hành)
        if (isPolicyInquiry(lower)) {
            return ChatMessageResponse.builder()
                    .intent("STORE_POLICY")
                    .reply("Dạ, chính sách của ToyToiShop:\n" +
                           "• Vận chuyển: Miễn phí giao hàng cho đơn từ 500.000đ, phí ship đồng giá toàn quốc 25.000đ.\n" +
                           "• Đổi trả: Hỗ trợ 1 đổi 1 trong vòng 7 ngày nếu có lỗi từ nhà sản xuất hoặc hộp bị móp méo khi vận chuyển.\n" +
                           "• Cam kết: 100% sản phẩm chính hãng (Bandai, Good Smile, Kotobukiya, Banpresto...) đầy đủ tem nhãn.")
                    .suggestions(List.of())
                    .build();
        }

        // 2. Tra cứu đơn hàng
        if (isOrderInquiry(lower)) {
            if (currentUserId != null && !currentUserId.isBlank()) {
                return ChatMessageResponse.builder()
                        .intent("ORDER_TRACKING")
                        .reply("Để kiểm tra chi tiết các đơn hàng của mình, anh/chị có thể nhấn vào mục 'Lịch sử đơn hàng' trên thanh menu hoặc vào trang Tài khoản để xem trạng thái vận chuyển theo thời gian thực nhé!")
                        .suggestions(List.of())
                        .build();
            } else {
                return ChatMessageResponse.builder()
                        .intent("ORDER_TRACKING")
                        .reply("Anh/chị vui lòng Đăng nhập vào tài khoản để em có thể hỗ trợ tra cứu tiến độ đơn hàng chính xác nhất ạ!")
                        .suggestions(List.of())
                        .build();
            }
        }

        // 3. Chào hỏi
        if (isGreeting(lower)) {
            return ChatMessageResponse.builder()
                    .intent("GREETING")
                    .reply("Konnichiwa! Em là ToiToi Bot - Trợ lý đồ chơi & mô hình anime của ToyToiShop. Em có thể giúp anh/chị tìm kiếm mô hình, tra cứu giá, xem chính sách giao hàng hoặc kiểm tra đơn hàng ạ!")
                    .suggestions(getTrendingSuggestions())
                    .build();
        }

        // 4. Tư vấn sản phẩm theo từ khóa hoặc khoảng giá
        String searchKeyword = extractSearchKeyword(lower);
        Page<Product> productPage = productRepository.searchActiveByKeywordOrSlug(
                searchKeyword,
                PageRequest.of(0, 4)
        );

        List<ChatProductSuggestion> suggestions = productPage.getContent().stream()
                .map(this::mapToSuggestion)
                .toList();

        if (!suggestions.isEmpty()) {
            return ChatMessageResponse.builder()
                    .intent("PRODUCT_INQUIRY")
                    .reply(String.format("Dạ, em tìm thấy một số mô hình '%s' cực hot đang có sẵn tại shop dành cho anh/chị đây ạ:", searchKeyword))
                    .suggestions(suggestions)
                    .build();
        }

        // 5. Fallback - Gợi ý chung
        return ChatMessageResponse.builder()
                .intent("DEFAULT")
                .reply("Dạ em chưa hiểu rõ yêu cầu lắm, nhưng đây là những mẫu mô hình và collectibles đang được các bạn săn đón nhiều nhất tại shop tuần này ạ:")
                .suggestions(getTrendingSuggestions())
                .build();
    }

    private boolean isGreeting(String text) {
        return text.matches(".*\\b(hello|hi|hey|alo|konnichiwa)\\b.*")
                || text.contains("chào")
                || text.contains("chao bot")
                || text.contains("ad oi")
                || text.contains("ad ơi");
    }

    private boolean isPolicyInquiry(String text) {
        return text.contains("ship") || text.contains("vận chuyển") || text.contains("giao hàng")
                || text.contains("đổi trả") || text.contains("bảo hành") || text.contains("chính hãng");
    }

    private boolean isOrderInquiry(String text) {
        return text.contains("đơn hàng") || text.contains("tra cứu đơn") || text.contains("đơn của tôi")
                || text.contains("mã đơn") || text.contains("khi nào nhận được");
    }

    private String extractSearchKeyword(String text) {
        String[] animeKeywords = {
                "gundam", "one piece", "naruto", "dragon ball", "frieren",
                "blue lock", "jujutsu", "figure", "mô hình", "nendoroid", "gunpla"
        };
        for (String kw : animeKeywords) {
            if (text.contains(kw)) {
                return kw;
            }
        }

        // Loại bỏ các từ dừng thông dụng
        String cleaned = text.replaceAll("(tìm|mua|cho tôi|gợi ý|xem|sản phẩm|mẫu|giá rẻ|dưới|trên|có|không|với)", "")
                .trim();
        return cleaned.isEmpty() ? "gundam" : cleaned;
    }

    private List<ChatProductSuggestion> getTrendingSuggestions() {
        return productRepository.findLatestDisplayableProducts(PageRequest.of(0, 3)).stream()
                .map(this::mapToSuggestion)
                .toList();
    }

    private ChatProductSuggestion mapToSuggestion(Product p) {
        BigDecimal price = p.getCurrentPrice() != null ? p.getCurrentPrice()
                : (p.getSalePrice() != null ? p.getSalePrice() : BigDecimal.ZERO);
        if (price.compareTo(BigDecimal.ZERO) == 0 && p.getVariants() != null && !p.getVariants().isEmpty()) {
            price = p.getVariants().get(0).getPrice() != null ? p.getVariants().get(0).getPrice() : BigDecimal.ZERO;
        }

        return ChatProductSuggestion.builder()
                .id(p.getId() != null ? p.getId().toString() : "")
                .name(p.getName())
                .price(price)
                .salePrice(p.getSalePrice())
                .imageUrl(p.getImageUrl() != null ? p.getImageUrl() : "")
                .category(p.getCategory() != null ? p.getCategory().getName() : "Anime Figures")
                .build();
    }
}
