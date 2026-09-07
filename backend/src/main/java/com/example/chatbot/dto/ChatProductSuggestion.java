package com.example.chatbot.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatProductSuggestion {

    private String id;
    private String name;
    private BigDecimal price;
    private BigDecimal salePrice;
    private String imageUrl;
    private String category;
}
