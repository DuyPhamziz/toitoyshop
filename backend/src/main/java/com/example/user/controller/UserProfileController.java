package com.example.user.controller;

import com.example.auth.dto.UserResponse;
import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.common.dto.ApiResponse;
import com.example.security.AccessControlService;
import com.example.user.dto.UpdateUserProfileDetailsRequest;
import com.example.user.dto.UserProfileAddressDto;
import com.example.user.dto.UserProfileDetailsResponse;
import com.example.user.entity.UserAddress;
import com.example.user.entity.UserProfile;
import com.example.user.repository.UserAddressRepository;
import com.example.user.repository.UserProfileRepository;
import com.example.user.service.VietnamAddressValidator;
import com.example.user.service.UserImageStorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserProfileController {
    private final UserRepository userRepository;
    private final AccessControlService accessControlService;
    private final UserImageStorageService userImageStorageService;
    private final UserProfileRepository userProfileRepository;
    private final UserAddressRepository userAddressRepository;
    private final VietnamAddressValidator vietnamAddressValidator;

    @GetMapping("/me/profile")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<UserProfileDetailsResponse>> getMyProfile() {
        UUID currentUserId = accessControlService.getCurrentUserId();
        if (currentUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        UserProfile profile = userProfileRepository.findByUserId(currentUserId).orElse(null);
        List<UserAddress> addresses = userAddressRepository.findByUserIdOrderByCreatedAtDesc(currentUserId);
        UserAddress latestAddress = addresses.isEmpty() ? null : addresses.get(0);

        UserProfileDetailsResponse response = UserProfileDetailsResponse.builder()
                .userId(user.getId())
                .fullName(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .bio(profile != null ? profile.getBio() : null)
                .address(mapAddress(latestAddress))
                .createdAt(user.getCreatedAt())
                .updatedAt(profile != null ? profile.getUpdatedAt() : null)
                .build();

        return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", response));
    }

    @PutMapping("/me/profile")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<UserProfileDetailsResponse>> updateMyProfile(
            @Valid @RequestBody UpdateUserProfileDetailsRequest request) {
        UUID currentUserId = accessControlService.getCurrentUserId();
        if (currentUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        if (request.getAddress() != null && request.getAddress().getProvince() != null
                && !vietnamAddressValidator.isValidVietnamProvince(request.getAddress().getProvince())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Tinh/thanh pho khong hop le o Viet Nam"));
        }

        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setUsername(request.getFullName().trim());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            user.setEmail(request.getEmail().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        userRepository.save(user);

        UserProfile profile = userProfileRepository.findByUserId(currentUserId)
                .orElseGet(() -> UserProfile.builder().userId(currentUserId).build());
        if (request.getBio() != null) {
            profile.setBio(request.getBio().trim());
        }
        profile.setUpdatedAt(OffsetDateTime.now());
        userProfileRepository.save(profile);

        if (request.getAddress() != null) {
            UserAddress address = userAddressRepository.findByUserIdOrderByCreatedAtDesc(currentUserId)
                    .stream().findFirst()
                    .orElseGet(() -> UserAddress.builder().user(user).build());

            UserProfileAddressDto reqAddress = request.getAddress();
            if (reqAddress.getRecipientName() != null) {
                address.setRecipientName(reqAddress.getRecipientName().trim());
            }
            if (reqAddress.getPhone() != null) {
                address.setPhone(reqAddress.getPhone().trim());
            }
            if (reqAddress.getProvince() != null) {
                address.setProvince(reqAddress.getProvince().trim());
            }
            if (reqAddress.getDistrict() != null) {
                address.setDistrict(reqAddress.getDistrict().trim());
            }
            if (reqAddress.getWard() != null) {
                address.setWard(reqAddress.getWard().trim());
            }
            if (reqAddress.getStreet() != null) {
                address.setAddressLine(reqAddress.getStreet().trim());
            }
            if (reqAddress.getZipCode() != null) {
                address.setZipCode(reqAddress.getZipCode().trim());
            }
            if (Boolean.TRUE.equals(reqAddress.getIsDefault())) {
                userAddressRepository.clearDefaultForUser(currentUserId);
                address.setIsDefault(true);
            }
            userAddressRepository.save(address);
        }

        UserAddress latestAddress = userAddressRepository.findByUserIdOrderByCreatedAtDesc(currentUserId)
                .stream().findFirst().orElse(null);

        UserProfileDetailsResponse response = UserProfileDetailsResponse.builder()
                .userId(user.getId())
                .fullName(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .bio(profile.getBio())
                .address(mapAddress(latestAddress))
                .createdAt(user.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();

        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable UUID id) {
        if (!accessControlService.canAccessUserId(id)) {
            throw new AccessDeniedException("Access denied to this user profile");
        }

        log.info("📊 Fetching user: {}", id);

        Optional<User> user = userRepository.findById(id);
        if (user.isEmpty()) {
            log.warn("❌ User not found: {}", id);
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Người dùng không tồn tại"));
        }

        User u = user.get();
        UserResponse response = UserResponse.builder()
                .id(u.getId())
                .firstName(u.getFirstName())
                .lastName(u.getLastName())
                .email(u.getEmail())
                .phone(u.getPhone())
                .build();

        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", response));
    }

    @PostMapping(value = "/{id}/upload-avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> uploadAvatar(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) {
        if (!accessControlService.canAccessUserId(id)) {
            throw new AccessDeniedException("Access denied to this user profile");
        }

        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // Keep reference to previous avatar so we can delete it after storing the new one
        String previousAvatar = user.getAvatar();

        String avatarUrl = userImageStorageService.store(file);
        user.setAvatar(avatarUrl);
        User saved = userRepository.save(user);

        // Attempt to remove old avatar file (if any and different)
        try {
            if (previousAvatar != null && !previousAvatar.isBlank()) {
                // Extract filename portion (strip query params)
                String prevFile = previousAvatar;
                int idx = prevFile.lastIndexOf('/');
                if (idx >= 0) prevFile = prevFile.substring(idx + 1);
                int q = prevFile.indexOf('?');
                if (q >= 0) prevFile = prevFile.substring(0, q);

                String newFile = avatarUrl;
                int nidx = newFile.lastIndexOf('/');
                if (nidx >= 0) newFile = newFile.substring(nidx + 1);
                int nq = newFile.indexOf('?');
                if (nq >= 0) newFile = newFile.substring(0, nq);

                if (!prevFile.isBlank() && !prevFile.equals(newFile)) {
                    boolean deleted = userImageStorageService.delete(prevFile);
                    if (!deleted) {
                        log.warn("Failed to delete previous avatar file: {} for user {}", prevFile, id);
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("Error while deleting previous avatar for user {}: {}", id, ex.getMessage());
        }

        UserResponse response = UserResponse.builder()
                .id(saved.getId())
                .firstName(saved.getFirstName())
                .lastName(saved.getLastName())
                .email(saved.getEmail())
                .phone(saved.getPhone())
                .avatar(saved.getAvatar())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Avatar uploaded successfully", response));
    }

    @GetMapping("/images/{fileName:.+}")
    public ResponseEntity<Resource> getUserImage(@PathVariable String fileName) {
        try {
            Path imagePath = userImageStorageService.resolveImagePath(fileName);
            if (!Files.exists(imagePath) || !Files.isRegularFile(imagePath)) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new UrlResource(imagePath.toUri());
            String contentType = Files.probeContentType(imagePath);
            MediaType mediaType = contentType != null ? MediaType.parseMediaType(contentType) : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    private UserProfileAddressDto mapAddress(UserAddress address) {
        if (address == null) {
            return null;
        }
        return UserProfileAddressDto.builder()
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
