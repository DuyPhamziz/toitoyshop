package com.example.product.service;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.product.entity.Product;
import com.example.product.entity.ProductView;
import com.example.product.entity.ProductViewId;
import com.example.product.repository.ProductRepository;
import com.example.product.repository.ProductViewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service for tracking product views - essential for recommendations
 */
@Service
@RequiredArgsConstructor
public class ProductViewTrackingService {

    private final ProductViewRepository productViewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    /**
     * Track a product view by a user
     * This data is used for personalized recommendations
     */
    @Transactional
    public void trackView(UUID userId, UUID productId) {
        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        if (user == null || product == null) {
            return;
        }

        // Create a new view record
        ProductView view = ProductView.builder()
                .user(user)
                .product(product)
                .viewedAt(LocalDateTime.now())
                .build();

        // Set the composite ID
        ProductViewId id = new ProductViewId(userId, productId, LocalDateTime.now());
        view.setId(id);

        productViewRepository.save(view);
    }
}
