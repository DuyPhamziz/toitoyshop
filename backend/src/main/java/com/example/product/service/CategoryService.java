package com.example.product.service;

import com.example.product.dto.CategoryResponse;
import com.example.product.dto.CreateCategoryRequest;
import com.example.product.dto.UpdateCategoryRequest;
import java.util.List;

/**
 * Service interface for Category management
 */
public interface CategoryService {
    CategoryResponse createCategory(CreateCategoryRequest request);
    CategoryResponse updateCategory(String categoryId, UpdateCategoryRequest request);
    CategoryResponse getCategoryById(String categoryId);
    List<CategoryResponse> getAllActiveCategories();
    List<CategoryResponse> getAllCategories();
    void deleteCategory(String categoryId);
}
