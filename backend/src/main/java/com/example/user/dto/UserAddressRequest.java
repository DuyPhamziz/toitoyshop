package com.example.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserAddressRequest {

    @Size(max = 100, message = "Tên người nhận không được vượt quá 100 ký tự")
    private String recipientName;

    @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại phải gồm 10-11 chữ số, bắt đầu bằng 0")
    private String phone;

    @NotBlank(message = "Tỉnh/thành phố là bắt buộc")
    @Size(max = 100, message = "Tỉnh/thành phố không được vượt quá 100 ký tự")
    private String province;

    @NotBlank(message = "Quận/huyện là bắt buộc")
    @Size(max = 100, message = "Quận/huyện không được vượt quá 100 ký tự")
    private String district;

    @NotBlank(message = "Phường/xã là bắt buộc")
    @Size(max = 100, message = "Phường/xã không được vượt quá 100 ký tự")
    private String ward;

    @NotBlank(message = "Địa chỉ chi tiết là bắt buộc")
    @Size(max = 500, message = "Địa chỉ chi tiết không được vượt quá 500 ký tự")
    private String street;

    @Size(max = 10, message = "Mã bưu điện không được vượt quá 10 ký tự")
    private String zipCode;

    private Boolean isDefault;
}
