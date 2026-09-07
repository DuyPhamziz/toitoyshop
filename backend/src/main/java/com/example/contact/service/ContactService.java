package com.example.contact.service;

import com.example.contact.dto.ContactMessageDTO;
import com.example.contact.dto.CreateContactRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.UUID;

public interface ContactService {

    // Staff management
    Page<ContactMessageDTO> getAllMessages(Pageable pageable);
    Page<ContactMessageDTO> getMessagesByStatus(String status, Pageable pageable);
    Page<ContactMessageDTO> searchMessages(String keyword, Pageable pageable);
    ContactMessageDTO getMessageById(UUID id);
    void markAsRead(UUID id);
    void replyToMessage(UUID id, String reply, UUID staffId);
    void closeMessage(UUID id);
    void deleteMessage(UUID id);
    long countNewMessages();

    // Public submission (user-facing form)
    ContactMessageDTO submitMessage(CreateContactRequest request);
}
