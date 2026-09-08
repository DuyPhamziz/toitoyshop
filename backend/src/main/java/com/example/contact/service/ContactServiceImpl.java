package com.example.contact.service;

import com.example.contact.dto.ContactMessageDTO;
import com.example.contact.dto.CreateContactRequest;
import com.example.contact.entity.ContactMessage;
import com.example.contact.repository.ContactMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class ContactServiceImpl implements ContactService {

    private final ContactMessageRepository contactRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<ContactMessageDTO> getAllMessages(Pageable pageable) {
        return contactRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(ContactMessageDTO::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ContactMessageDTO> getMessagesByStatus(String status, Pageable pageable) {
        try {
            ContactMessage.Status s = ContactMessage.Status.valueOf(status.toUpperCase());
            return contactRepository.findByStatusOrderByCreatedAtDesc(s, pageable)
                    .map(ContactMessageDTO::fromEntity);
        } catch (IllegalArgumentException e) {
            return getAllMessages(pageable);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ContactMessageDTO> searchMessages(String keyword, Pageable pageable) {
        return contactRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrSubjectContainingIgnoreCaseOrderByCreatedAtDesc(
                keyword, keyword, keyword, pageable
        ).map(ContactMessageDTO::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public ContactMessageDTO getMessageById(UUID id) {
        return contactRepository.findById(id)
                .map(ContactMessageDTO::fromEntity)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin nhắn"));
    }

    @Override
    public void markAsRead(UUID id) {
        ContactMessage msg = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin nhắn"));
        if (msg.getStatus() == ContactMessage.Status.NEW) {
            msg.setStatus(ContactMessage.Status.READ);
            contactRepository.save(msg);
        }
    }

    @Override
    public void replyToMessage(UUID id, String reply, UUID staffId) {
        ContactMessage msg = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin nhắn"));
        msg.setReply(reply);
        msg.setStatus(ContactMessage.Status.REPLIED);
        msg.setRepliedBy(staffId);
        msg.setRepliedAt(OffsetDateTime.now());
        contactRepository.save(msg);
    }

    @Override
    public void closeMessage(UUID id) {
        ContactMessage msg = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin nhắn"));
        msg.setStatus(ContactMessage.Status.CLOSED);
        contactRepository.save(msg);
    }

    @Override
    public void deleteMessage(UUID id) {
        contactRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long countNewMessages() {
        return contactRepository.countByStatus(ContactMessage.Status.NEW);
    }

    @Override
    public ContactMessageDTO submitMessage(CreateContactRequest request) {
        ContactMessage msg = ContactMessage.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .subject(request.getSubject())
                .message(request.getMessage())
                .status(ContactMessage.Status.NEW)
                .build();
        return ContactMessageDTO.fromEntity(contactRepository.save(msg));
    }
}
