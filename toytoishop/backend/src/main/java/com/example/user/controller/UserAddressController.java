package com.example.user.controller;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.common.dto.ApiResponse;
import com.example.security.AccessControlService;
import com.example.user.dto.UserProfileAddressDto;
import com.example.user.dto.UserAddressRequest;
import com.example.user.entity.UserAddress;
import com.example.user.repository.UserAddressRepository;
import com.example.user.service.VietnamAddressValidator;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for managing user's shipping addresses.
 * Allows CRUD operations and setting a default address.
 */
@RestController
@RequestMapping("/users/me/addresses")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
public class UserAddressController {

    private final UserAddressRepository userAddressRepository;
    private final UserRepository userRepository;
    private final AccessControlService accessControlService;
    private final VietnamAddressValidator vietnamAddressValidator;

    // ─── GET all addresses ─────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserProfileAddressDto>>> getMyAddresses() {
        UUID userId = getCurrentUserIdOrThrow();
        List<UserAddress> addresses = userAddressRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<UserProfileAddressDto> dtos = addresses.stream()
                .map(this::toDto)
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Danh sách địa chỉ.", dtos));
    }

    // ─── POST create address ────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<ApiResponse<UserProfileAddressDto>> createAddress(
            @Valid @RequestBody UserAddressRequest request) {

        UUID userId = getCurrentUserIdOrThrow();
        validateAddressRequest(request);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // If this is the first address or isDefault=true, clear existing defaults
        boolean setAsDefault = Boolean.TRUE.equals(request.getIsDefault());
        if (setAsDefault) {
            userAddressRepository.clearDefaultForUser(userId);
        }

        UserAddress address = UserAddress.builder()
                .user(user)
                .recipientName(safeTrim(request.getRecipientName()))
                .phone(safeTrim(request.getPhone()))
                .province(request.getProvince())
                .district(request.getDistrict())
                .ward(safeTrim(request.getWard()))
                .addressLine(safeTrim(request.getStreet()))
                .zipCode(safeTrim(request.getZipCode()))
                .isDefault(setAsDefault)
                .build();

        UserAddress saved = userAddressRepository.save(address);
        log.info("[UserAddress] Created address {} for user {}", saved.getId(), userId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Địa chỉ đã được lưu.", toDto(saved)));
    }

    // ─── PUT update address ─────────────────────────────────────────────────────

    @PutMapping("/{addressId}")
    public ResponseEntity<ApiResponse<UserProfileAddressDto>> updateAddress(
            @PathVariable UUID addressId,
            @Valid @RequestBody UserAddressRequest request) {

        UUID userId = getCurrentUserIdOrThrow();
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new IllegalArgumentException("Địa chỉ không tồn tại"));

        // Security check: belongs to current user
        if (!address.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Bạn không có quyền chỉnh sửa địa chỉ này."));
        }

        validateAddressRequest(request);

        boolean setAsDefault = Boolean.TRUE.equals(request.getIsDefault());
        if (setAsDefault) {
            userAddressRepository.clearDefaultForUser(userId);
        }

        address.setRecipientName(safeTrim(request.getRecipientName()));
        address.setPhone(safeTrim(request.getPhone()));
        address.setProvince(request.getProvince());
        address.setDistrict(request.getDistrict());
        address.setWard(safeTrim(request.getWard()));
        address.setAddressLine(safeTrim(request.getStreet()));
        address.setZipCode(safeTrim(request.getZipCode()));
        address.setIsDefault(setAsDefault);

        UserAddress saved = userAddressRepository.save(address);
        log.info("[UserAddress] Updated address {} for user {}", addressId, userId);

        return ResponseEntity.ok(ApiResponse.success("Địa chỉ đã được cập nhật.", toDto(saved)));
    }

    // ─── DELETE address ────────────────────────────────────────────────────────

    @DeleteMapping("/{addressId}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable UUID addressId) {
        UUID userId = getCurrentUserIdOrThrow();
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new IllegalArgumentException("Địa chỉ không tồn tại"));

        if (!address.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Bạn không có quyền xóa địa chỉ này."));
        }

        userAddressRepository.delete(address);
        log.info("[UserAddress] Deleted address {} for user {}", addressId, userId);

        return ResponseEntity.ok(ApiResponse.success("Địa chỉ đã được xóa.", null));
    }

    // ─── PUT set default address ───────────────────────────────────────────────

    @PutMapping("/{addressId}/default")
    public ResponseEntity<ApiResponse<UserProfileAddressDto>> setDefaultAddress(@PathVariable UUID addressId) {
        UUID userId = getCurrentUserIdOrThrow();
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new IllegalArgumentException("Địa chỉ không tồn tại"));

        if (!address.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Bạn không có quyền thay đổi địa chỉ này."));
        }

        userAddressRepository.clearDefaultForUser(userId);
        address.setIsDefault(true);
        UserAddress saved = userAddressRepository.save(address);

        log.info("[UserAddress] Set default address {} for user {}", addressId, userId);
        return ResponseEntity.ok(ApiResponse.success("Địa chỉ mặc định đã được cập nhật.", toDto(saved)));
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private UUID getCurrentUserIdOrThrow() {
        UUID userId = accessControlService.getCurrentUserId();
        if (userId == null) {
            throw new IllegalStateException("User not authenticated");
        }
        return userId;
    }

    private void validateAddressRequest(UserAddressRequest request) {
        if (request.getProvince() == null || request.getProvince().isBlank()) {
            throw new IllegalArgumentException("Tỉnh/thành phố là bắt buộc");
        }
        if (!vietnamAddressValidator.isValidVietnamProvince(request.getProvince())) {
            throw new IllegalArgumentException("Tỉnh/thành phố không hợp lệ tại Việt Nam");
        }
        if (request.getDistrict() == null || request.getDistrict().isBlank()) {
            throw new IllegalArgumentException("Quận/huyện là bắt buộc");
        }
        if (request.getWard() == null || request.getWard().isBlank()) {
            throw new IllegalArgumentException("Phường/xã là bắt buộc");
        }
        if (request.getStreet() == null || request.getStreet().isBlank()) {
            throw new IllegalArgumentException("Địa chỉ chi tiết là bắt buộc");
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()
                && !request.getPhone().matches("^0\\d{9,10}$")) {
            throw new IllegalArgumentException("Số điện thoại không hợp lệ");
        }
    }

    private String safeTrim(String value) {
        return value != null ? value.trim() : null;
    }

    private UserProfileAddressDto toDto(UserAddress address) {
        return UserProfileAddressDto.builder()
                    .id(address.getId())
                .recipientName(address.getRecipientName())
                .phone(address.getPhone())
                .province(address.getProvince())
                .district(address.getDistrict())
                .ward(address.getWard())
                .street(address.getAddressLine())
                .zipCode(address.getZipCode())
                .isDefault(address.getIsDefault())
                .build();
    }
}
