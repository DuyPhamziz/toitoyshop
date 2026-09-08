package com.example.user.dto;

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
public class UserProfileDetailsResponse {
    private UUID userId;
    private String fullName;
    private String email;
    private String phone;
    private String avatar;
    private String bio;
    private UserProfileAddressDto address;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
