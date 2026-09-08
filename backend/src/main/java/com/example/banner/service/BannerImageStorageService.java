package com.example.banner.service;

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
public class BannerImageStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
        "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    @Value("${app.upload.banner-images-dir:uploads/banners}")
    private String bannerImagesDir;

    @Value("${app.upload.banner-images-max-size-bytes:10485760}")
    private long maxImageSizeBytes;

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }

        if (file.getSize() > maxImageSizeBytes) {
            throw new IllegalArgumentException(
                "Image file exceeds allowed size of " + (maxImageSizeBytes / 1024 / 1024) + "MB"
            );
        }

        String originalName = file.getOriginalFilename();
        String ext = StringUtils.getFilenameExtension(originalName);
        if (ext == null || !ALLOWED_EXTENSIONS.contains(ext.toLowerCase())) {
            throw new IllegalArgumentException("Only jpg, jpeg, png, webp, gif are supported");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid image format. Only JPEG, PNG, WebP, GIF allowed");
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
            log.info("Stored banner image: {}", target);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store banner image", e);
        }

        return "/api/banners/images/" + fileName;
    }

    public Path resolveImagePath(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            throw new IllegalArgumentException("File name is required");
        }
        for (Path basePath : resolveBasePathCandidates()) {
            Path candidate = basePath.resolve(fileName).normalize();
            if (!candidate.startsWith(basePath)) {
                continue;
            }
            if (Files.exists(candidate)) {
                return candidate;
            }
        }
        Path fallbackBase = resolveWriteBasePath();
        Path resolvedPath = fallbackBase.resolve(fileName).normalize();
        if (!resolvedPath.startsWith(fallbackBase)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return resolvedPath;
    }

    private Set<Path> resolveBasePathCandidates() {
        Path configuredPath = Paths.get(bannerImagesDir);
        if (configuredPath.isAbsolute()) {
            return Set.of(configuredPath.toAbsolutePath().normalize());
        }

        Path cwd = Paths.get("").toAbsolutePath().normalize();
        Path primary = cwd.resolve(configuredPath).normalize();
        Path backendRelative = cwd.resolve("backend").resolve(configuredPath).normalize();

        java.util.Set<Path> candidates = new java.util.LinkedHashSet<>();
        candidates.add(primary);
        candidates.add(backendRelative);
        return candidates;
    }

    private Path resolveWriteBasePath() {
        return resolveBasePathCandidates().iterator().next();
    }
}

