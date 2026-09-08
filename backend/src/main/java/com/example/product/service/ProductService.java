package com.example.product.service;

import com.example.product.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

/**
 * Service interface for Product management
 */
public interface ProductService {
    ProductResponse createProduct(CreateProductRequest request);
    ProductResponse updateProduct(String productId, UpdateProductRequest request);
    ProductResponse getProductById(String productId);
    Page<ProductResponse> getAllProducts(Pageable pageable);
    Page<ProductResponse> getAllProductsForAdmin(Pageable pageable);
    Page<ProductResponse> getAllActiveProducts(Pageable pageable);
    Page<ProductResponse> searchProducts(String keyword, Pageable pageable);
    Page<ProductResponse> searchProductsForAdmin(String keyword, Pageable pageable);
    Page<ProductResponse> getProductsByCategory(String categoryId, Pageable pageable);
    void deleteProduct(String productId);
    ProductResponse deactivateProduct(String productId);
    void updateCurrentPrice(String productId, java.math.BigDecimal newPrice);
    List<ProductResponse> getNewArrivals(int limit);
    List<ProductResponse> getBestSellers(int limit);
    List<ProductSuggestionDto> getSearchSuggestions(String query, int limit);
}

