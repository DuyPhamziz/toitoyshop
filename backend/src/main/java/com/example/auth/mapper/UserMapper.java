package com.example.auth.mapper;

import com.example.auth.dto.UserResponse;
import com.example.auth.entity.User;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
            .role(user.getRole() != null && user.getRole().getName() != null
                ? user.getRole().getName().toUpperCase(Locale.ROOT)
                : "CUSTOMER")
                .enabled(Boolean.TRUE.equals(user.getIsActive()))
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }
}
