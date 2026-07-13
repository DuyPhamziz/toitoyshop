package com.example.user.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class UserImageStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp"
    );

    @Value("${app.upload.user-images-dir:uploads/users}")
    private String userImagesDir;

    @Value("${app.upload.user-images-max-size-bytes:5242880}")
    private long maxImageSizeBytes;

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Avatar file is required");
        }

        if (file.getSize() > maxImageSizeBytes) {
            throw new IllegalArgumentException(
                    "Avatar exceeds allowed size of " + (maxImageSizeBytes / 1024 / 1024) + "MB"
            );
        }

        String originalName = file.getOriginalFilename();
        String cleanedName = sanitizeOriginalFilename(originalName);
        String ext = StringUtils.getFilenameExtension(cleanedName);
        if (ext == null || !ALLOWED_EXTENSIONS.contains(ext.toLowerCase())) {
            throw new IllegalArgumentException("Only jpg, jpeg, png, webp are supported");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid image format. Only JPEG, PNG, WebP allowed");
        }

        String fileName = UUID.randomUUID() + "." + ext.toLowerCase();
        Path uploadPath = resolveWriteBasePath();

        try {
            Files.createDirectories(uploadPath);
            Path target = uploadPath.resolve(fileName).normalize();
            if (!target.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store user avatar", e);
        }

        return "/api/users/images/" + fileName;
    }

    public Path resolveImagePath(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            throw new IllegalArgumentException("File name is required");
        }
        Path basePath = resolveWriteBasePath();
        Path resolvedPath = basePath.resolve(fileName).normalize();
        if (!resolvedPath.startsWith(basePath)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return resolvedPath;
    }

    private Path resolveWriteBasePath() {
        Path configuredPath = Paths.get(userImagesDir);
        if (configuredPath.isAbsolute()) {
            return configuredPath.toAbsolutePath().normalize();
        }
        return Paths.get("").toAbsolutePath().normalize().resolve(configuredPath).normalize();
    }

    /**
     * Delete an existing user image file by file name if it exists in any candidate upload directory.
     * Returns true if a file was deleted, false if no file found or deletion failed.
     */
    public boolean delete(String fileName) {
        if (fileName == null || fileName.isBlank()) return false;
        Path basePath = resolveWriteBasePath();
        Path target = basePath.resolve(fileName).normalize();
        if (!target.startsWith(basePath)) return false;
        try {
            if (Files.exists(target) && Files.isRegularFile(target)) {
                Files.delete(target);
                log.info("Deleted user image: {}", target);
                return true;
            }
        } catch (IOException e) {
            log.warn("Failed to delete user image: {} => {}", target, e.getMessage());
        }
        return false;
    }

    private String sanitizeOriginalFilename(String originalName) {
        if (originalName == null || originalName.isBlank()) {
            return "file";
        }
        String fileName = Paths.get(originalName).getFileName().toString();
        return fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
