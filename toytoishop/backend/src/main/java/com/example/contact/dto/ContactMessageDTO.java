package com.example.contact.dto;

import com.example.contact.entity.ContactMessage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContactMessageDTO {
    private UUID id;
    private String name;
    private String email;
    private String phone;
    private String subject;
    private String message;
    private String status;
    private String reply;
    private UUID repliedBy;
    private OffsetDateTime repliedAt;
    private OffsetDateTime createdAt;

    public static ContactMessageDTO fromEntity(ContactMessage entity) {
        return ContactMessageDTO.builder()
                .id(entity.getId())
                .name(entity.getName())
                .email(entity.getEmail())
                .phone(entity.getPhone())
                .subject(entity.getSubject())
                .message(entity.getMessage())
                .status(entity.getStatus().name())
                .reply(entity.getReply())
                .repliedBy(entity.getRepliedBy())
                .repliedAt(entity.getRepliedAt())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
