package com.example.config;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Component
@Slf4j
public class UploadDirectoryInitializer {

    @Value("${app.upload.product-images-dir:uploads/products}")
    private String productImagesDir;

    @Value("${app.upload.banner-images-dir:uploads/banners}")
    private String bannerImagesDir;

    @Value("${app.upload.user-images-dir:uploads/users}")
    private String userImagesDir;

    @PostConstruct
    public void initDirectories() {
        createDirectory(productImagesDir);
        createDirectory(bannerImagesDir);
        createDirectory(userImagesDir);
    }

    private void createDirectory(String dir) {
        try {
            Path path = Paths.get(dir).toAbsolutePath().normalize();
            Files.createDirectories(path);
            log.info("Upload directory ready: {}", path);
        } catch (Exception ex) {
            log.error("Cannot create upload directory: {}", dir, ex);
        }
    }
}
