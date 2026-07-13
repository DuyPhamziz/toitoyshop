package com.example.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateUserProfileDetailsRequest {
    @Size(max = 100, message = "Ho ten toi da 100 ky tu")
    private String fullName;

    @Email(message = "Email khong hop le")
    @Size(max = 150, message = "Email toi da 150 ky tu")
    private String email;

    @Size(max = 20, message = "So dien thoai toi da 20 ky tu")
    private String phone;

    @Size(max = 2000, message = "Bio toi da 2000 ky tu")
    private String bio;

    private UserProfileAddressDto address;
}
