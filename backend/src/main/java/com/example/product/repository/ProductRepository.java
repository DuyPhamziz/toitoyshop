package com.example.product.repository;

import com.example.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);
    List<Product> findByNameContainingIgnoreCase(String name);
    Page<Product> findByCategoryId(UUID categoryId, Pageable pageable);
    List<Product> findByCategoryId(UUID categoryId);
    List<Product> findByCategoryIdIn(List<UUID> categoryIds);
    @Query("SELECT p FROM Product p WHERE (p.isActive = true OR p.isActive IS NULL) AND p.deletedAt IS NULL")
    Page<Product> findDisplayableProducts(Pageable pageable);
    @Query("SELECT p FROM Product p WHERE (p.isActive = true OR p.isActive IS NULL) AND p.deletedAt IS NULL ORDER BY COALESCE(p.updatedAt, p.createdAt) DESC")
    List<Product> findLatestDisplayableProducts(Pageable pageable);
    Page<Product> findByIsActiveTrueAndDeletedAtIsNullAndNameContainingIgnoreCase(String name, Pageable pageable);
    @Query("SELECT p FROM Product p WHERE (p.isActive = true OR p.isActive IS NULL) AND p.deletedAt IS NULL AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Product> searchActiveByKeywordOrSlug(@Param("keyword") String keyword, Pageable pageable);
    @Query("SELECT p FROM Product p WHERE (p.isActive = true OR p.isActive IS NULL) AND p.deletedAt IS NULL AND p.category.id = :categoryId")
    Page<Product> findDisplayableProductsByCategory(@Param("categoryId") UUID categoryId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.deletedAt IS NULL AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Product> searchAllByKeyword(@Param("keyword") String keyword, Pageable pageable);
}
