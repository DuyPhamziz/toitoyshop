package com.example.product.service;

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
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

@Service
public class ProductImageStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
        "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    @Value("${app.upload.product-images-dir:uploads/products}")
    private String productImagesDir;

    @Value("${app.upload.product-images-max-size-bytes:5242880}")
    private long maxImageSizeBytes;

    private Set<Path> resolveBasePathCandidates() {
        Path configuredPath = Paths.get(productImagesDir);
        if (configuredPath.isAbsolute()) {
            return Set.of(configuredPath.toAbsolutePath().normalize());
        }

        Path cwd = Paths.get("").toAbsolutePath().normalize();
        Path primary = cwd.resolve(configuredPath).normalize();
        Path backendRelative = cwd.resolve("backend").resolve(configuredPath).normalize();

        Set<Path> candidates = new LinkedHashSet<>();
        candidates.add(primary);
        candidates.add(backendRelative);
        return candidates;
    }

    private boolean hasAnyFile(Path dir) {
        if (!Files.isDirectory(dir)) {
            return false;
        }
        try (var stream = Files.list(dir)) {
            return stream.findAny().isPresent();
        } catch (IOException ignored) {
            return false;
        }
    }

    private Path resolveWriteBasePath() {
        Path primary = resolveBasePathCandidates().iterator().next();
        Path backendRelative = null;
        for (Path candidate : resolveBasePathCandidates()) {
            if (!candidate.equals(primary)) {
                backendRelative = candidate;
                break;
            }
        }

        if (backendRelative != null) {
            if (hasAnyFile(backendRelative) && !hasAnyFile(primary)) {
                return backendRelative;
            }
            if (Files.exists(backendRelative) && !Files.exists(primary)) {
                return backendRelative;
            }
        }

        return primary;
    }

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
        String cleanedName = sanitizeOriginalFilename(originalName);
        String ext = StringUtils.getFilenameExtension(cleanedName);
        if (ext == null || !ALLOWED_EXTENSIONS.contains(ext.toLowerCase())) {
            throw new IllegalArgumentException("Only jpg, jpeg, png, webp, gif are supported");
        }

        // Validate content type
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid image format. Only JPEG, PNG, WebP, GIF allowed");
        }

        // Validate magic bytes (actual image content)
        try {
            if (!isValidImage(file.getInputStream(), ext.toLowerCase())) {
                throw new IllegalArgumentException("File content does not match its extension");
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Failed to validate image content");
        }

        String fileName = UUID.randomUUID() + "." + ext.toLowerCase();
        Path uploadPath = resolveWriteBasePath();

        try {
            Files.createDirectories(uploadPath);
            Path target = uploadPath.resolve(fileName).normalize();

            // Prevent path traversal
            if (!target.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store product image", e);
        }

        return "/api/products/images/" + fileName;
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

        // Preserve previous behavior if file is missing in all candidates.
        Path fallbackBase = resolveWriteBasePath();
        Path resolvedPath = fallbackBase.resolve(fileName).normalize();
        if (!resolvedPath.startsWith(fallbackBase)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return resolvedPath;
    }

    private String sanitizeOriginalFilename(String originalName) {
        if (originalName == null || originalName.isBlank()) {
            return "file";
        }
        String fileName = Paths.get(originalName).getFileName().toString();
        return fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    /**
     * Validate actual image content using magic bytes
     */
    private boolean isValidImage(InputStream inputStream, String extension) throws IOException {
        byte[] header = new byte[12];
        int bytesRead = inputStream.read(header);
        if (bytesRead < 4) return false;

        // Check magic bytes for common image formats
        return switch (extension) {
            case "jpg", "jpeg" -> header[0] == (byte) 0xFF && header[1] == (byte) 0xD8 && header[2] == (byte) 0xFF;
            case "png" -> header[0] == (byte) 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47;
            case "gif" -> (header[0] == 0x47 && header[1] == 0x49 && header[2] == 0x46) ||
                         (header[0] == 0x47 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x39);
            case "webp" -> header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46 &&
                          header[8] == 0x57 && header[9] == 0x45 && header[10] == 0x42 && header[11] == 0x50;
            default -> false;
        };
    }
}
