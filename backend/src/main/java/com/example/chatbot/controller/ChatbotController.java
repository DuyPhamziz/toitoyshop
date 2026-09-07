package com.example.chatbot.controller;

import com.example.chatbot.dto.ChatMessageRequest;
import com.example.chatbot.dto.ChatMessageResponse;
import com.example.chatbot.service.ChatbotService;
import com.example.common.dto.ApiResponse;
import com.example.security.AccessControlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;
    private final AccessControlService accessControlService;

    @PostMapping("/message")
    public ResponseEntity<ApiResponse<ChatMessageResponse>> sendMessage(@Valid @RequestBody ChatMessageRequest request) {
        String currentUserId = null;
        try {
            UUID uid = accessControlService.getCurrentUserId();
            if (uid != null) {
                currentUserId = uid.toString();
            }
        } catch (Exception ignored) {
            // Khách vãng lai chưa đăng nhập
        }

        ChatMessageResponse response = chatbotService.processMessage(request, currentUserId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
