package com.example.chatbot.service;

import com.example.chatbot.dto.ChatMessageRequest;
import com.example.chatbot.dto.ChatMessageResponse;

public interface ChatbotService {

    ChatMessageResponse processMessage(ChatMessageRequest request, String currentUserId);
}
