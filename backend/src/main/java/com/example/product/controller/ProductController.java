package com.example.product.controller;

import com.example.common.dto.ApiResponse;
import com.example.product.dto.CreateProductRequest;
import com.example.product.dto.ProductResponse;
import com.example.product.dto.UpsertVariantRequest;
import com.example.product.dto.UpdateProductPriceRequest;
import com.example.product.dto.UpdateProductRequest;
import com.example.product.dto.VariantResponse;
import com.example.product.service.ProductImageStorageService;
import com.example.product.service.ProductService;
import com.example.product.service.ProductVariantService;
import com.example.product.service.ProductViewTrackingService;
import com.example.security.AccessControlService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * REST API Controller for Product management
 */
@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
@Validated
public class ProductController {

    private final ProductService productService;
    private final ProductVariantService productVariantService;
    private final ProductImageStorageService productImageStorageService;
    private final ProductViewTrackingService productViewTrackingService;
    private final AccessControlService accessControlService;

    /**
     * GET /api/products/{productId}/view
     * Track product view for recommendations
     */
    @PostMapping("/{productId}/view")
    public ResponseEntity<ApiResponse<Void>> trackProductView(
            @PathVariable String productId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            UUID userId = accessControlService.getCurrentUserId();
            UUID productUuid = UUID.fromString(productId);
            productViewTrackingService.trackView(userId, productUuid);
        } catch (IllegalArgumentException ex) {
            // Invalid product UUID - ignore silently, analytics tracking should not block user
        } catch (Exception ex) {
            // Tracking failures should not affect the user experience
        }
        return ResponseEntity.ok(ApiResponse.success("View tracked", null));
    }

    /**
     * GET /api/products/best-sellers?limit=8
     * Get top-selling products by total order quantity
     */
    @GetMapping("/best-sellers")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getBestSellers(
            @RequestParam(defaultValue = "8") int limit) {
        List<ProductResponse> products = productService.getBestSellers(Math.min(limit, 20));
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    /**
     * GET /api/products/new-arrivals?limit=8
     * Get newest products ordered by updatedAt (fallback createdAt)
     */
    @GetMapping("/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getNewArrivals(
            @RequestParam(defaultValue = "8") int limit) {
        List<ProductResponse> products = productService.getNewArrivals(Math.min(limit, 20));
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    /**
     * GET /api/products/search/suggestions?q=gundam&limit=6
     * Live search autocomplete suggestions
     */
    @GetMapping("/search/suggestions")
    public ResponseEntity<ApiResponse<List<com.example.product.dto.ProductSuggestionDto>>> getSearchSuggestions(
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(defaultValue = "6") int limit) {
        List<com.example.product.dto.ProductSuggestionDto> suggestions = productService.getSearchSuggestions(query, Math.min(limit, 10));
        return ResponseEntity.ok(ApiResponse.success(suggestions));
    }


    @PostMapping
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(
            @Valid @RequestBody CreateProductRequest request) {
        ProductResponse response = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product created successfully", response));
    }
    
    @PutMapping("/{productId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(
            @PathVariable String productId,
            @Valid @RequestBody UpdateProductRequest request) {
        ProductResponse response = productService.updateProduct(productId, request);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", response));
    }
    
    @GetMapping("/{productId}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductById(
            @PathVariable String productId) {
        ProductResponse response = productService.getProductById(productId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAllProducts(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponse> response = productService.getAllProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAllProductsForAdmin(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(1000) int size,
            @RequestParam(required = false) String keyword) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponse> response;
        if (keyword != null && !keyword.trim().isEmpty()) {
            response = productService.searchProductsForAdmin(keyword.trim(), pageable);
        } else {
            response = productService.getAllProductsForAdmin(pageable);
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getAllActiveProducts(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponse> response = productService.getAllActiveProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> searchProducts(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponse> response = productService.searchProducts(keyword, pageable);
        if (response.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success("Khong tim thay", response));
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> getProductsByCategory(
            @PathVariable String categoryId,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProductResponse> response = productService.getProductsByCategory(categoryId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @DeleteMapping("/{productId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @PathVariable String productId) {
        productService.deleteProduct(productId);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    @GetMapping("/{productId}/variants")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<java.util.List<VariantResponse>>> getProductVariants(
            @PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(productVariantService.getVariantsByProductId(productId)));
    }

    @GetMapping("/{productId}/variants/public")
    public ResponseEntity<ApiResponse<java.util.List<VariantResponse>>> getPublicProductVariants(
            @PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(productVariantService.getPublicVariantsByProductId(productId)));
    }

    @PostMapping("/{productId}/variants")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<VariantResponse>> createVariant(
            @PathVariable String productId,
            @Valid @RequestBody UpsertVariantRequest request) {
        VariantResponse response = productVariantService.createVariant(productId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Variant created successfully", response));
    }

    @PatchMapping("/{productId}/price")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProductPrice(
            @PathVariable String productId,
            @Valid @RequestBody UpdateProductPriceRequest request) {
        productService.updateCurrentPrice(productId, request.getPrice());
        ProductResponse response = productService.getProductById(productId);
        return ResponseEntity.ok(ApiResponse.success("Product price updated successfully", response));
    }

    @PatchMapping("/{productId}/deactivate")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ProductResponse>> deactivateProduct(
            @PathVariable String productId) {
        ProductResponse response = productService.deactivateProduct(productId);
        return ResponseEntity.ok(ApiResponse.success("Product deactivated successfully", response));
    }

    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProductImage(
            @RequestParam("file") MultipartFile file) {
        String imageUrl = productImageStorageService.store(file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Image uploaded successfully", Map.of("imageUrl", imageUrl)));
    }

    @GetMapping("/images/{fileName:.+}")
    public ResponseEntity<Resource> getProductImage(@PathVariable String fileName) {
        try {
            Path imagePath = productImageStorageService.resolveImagePath(fileName);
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
            // Return 404 for any image loading errors (security: don't expose internal paths)
            return ResponseEntity.notFound().build();
        }
    }
}
