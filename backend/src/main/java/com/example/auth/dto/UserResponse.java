package com.example.auth.dto;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {
    
    private UUID id;
    private String username;
    private String email;
    private String role;
    private Boolean enabled;
    private String firstName;
    private String lastName;
    private String phone;
    private String avatar;
    private String createdAt;
}
