package com.example.review.service;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.order.repository.OrderRepository;
import com.example.product.dto.ProductResponse;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.product.service.ProductService;
import com.example.review.dto.CommentResponse;
import com.example.review.dto.CommentSummaryResponse;
import com.example.review.dto.CreateCommentRequest;
import com.example.review.dto.CreateRatingRequest;
import com.example.review.dto.LikeResponse;
import com.example.review.dto.ProductCommunityRankingResponse;
import com.example.review.entity.Like;
import com.example.review.entity.LikeId;
import com.example.review.entity.Review;
import com.example.review.repository.LikeRepository;
import com.example.review.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CommunityServiceImpl implements CommunityService {

    private final ReviewRepository reviewRepository;
    private final LikeRepository likeRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final OrderRepository orderRepository;

    /** Order statuses that indicate a completed purchase. */
    private static final List<String> COMPLETED_ORDER_STATUSES = List.of(
            "DELIVERED", "COMPLETED", "PAID"
    );
        private static final String REVIEW_TYPE_COMMENT = "COMMENT";

    @Override
    public CommentResponse createComment(String userId, CreateCommentRequest request) {
        User user = findUser(userId);
        Product product = findProduct(request.getProductId());

        // Comments are always allowed — no purchase required, unlimited per user per product
        Review review = Review.builder()
                .user(user)
                .product(product)
                .rating(5) // comments carry a neutral rating for display consistency
                .reviewType("COMMENT")
                .comment(request.getContent())
                .createdAt(OffsetDateTime.now())
                .isReadByStaff(false)
                .build();

        return toCommentResponse(reviewRepository.save(review), user.getId().toString(), false);
    }

    @Override
    public CommentResponse createRating(String userId, CreateRatingRequest request) {
        User user = findUser(userId);
        Product product = findProduct(request.getProductId());
        UUID userUUID = user.getId();
        UUID productUUID = product.getId();

        // Verify product was received (DELIVERED, COMPLETED, or PAID)
        boolean purchased = orderRepository.hasUserPurchasedProduct(
                userUUID, productUUID, COMPLETED_ORDER_STATUSES);
        if (!purchased) {
            throw new BusinessException("REVIEW_NOT_ALLOWED",
                    "Bạn cần nhận được hàng trước khi đánh giá sao.");
        }

        // One rating per user per product
        long existingRatings = reviewRepository.countRatingByUserIdAndProductId(userUUID, productUUID);
        if (existingRatings > 0) {
            throw new BusinessException("REVIEW_ALREADY_EXISTS",
                    "Bạn đã đánh giá sản phẩm này rồi.");
        }

        Review rating = Review.builder()
                .user(user)
                .product(product)
                .rating(request.getRating())
                .reviewType("RATING")
                .comment(null)
                .createdAt(OffsetDateTime.now())
                .isReadByStaff(false)
                .build();

        return toCommentResponse(reviewRepository.save(rating), user.getId().toString(), false);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getRatingsByProduct(String productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(UUID.fromString(productId)).stream()
                .filter(review -> "RATING".equalsIgnoreCase(review.getReviewType()))
                .map(review -> toCommentResponse(review, null, false))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByProduct(String productId) {
        return reviewRepository
                .findByProductIdAndReviewTypeOrderByCreatedAtDesc(UUID.fromString(productId), REVIEW_TYPE_COMMENT)
                .stream()
            .map(review -> toCommentResponse(review, null, false))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByUser(String userId) {
        return reviewRepository
            .findByUserIdAndReviewTypeOrderByCreatedAtDesc(UUID.fromString(userId), REVIEW_TYPE_COMMENT)
            .stream()
                .map(review -> toCommentResponse(review, userId, false))
                .toList();
    }

    @Override
    public void deleteComment(String commentId, String userId, boolean managerOverride) {
        Review review = reviewRepository.findById(UUID.fromString(commentId))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));
        if (!managerOverride && !review.getUser().getId().toString().equals(userId)) {
            throw new ResourceNotFoundException("Comment", "id", commentId);
        }
        reviewRepository.delete(review);
    }

    @Override
    public LikeResponse likeProduct(String userId, String productId) {
        User user = findUser(userId);
        Product product = findProduct(productId);

        LikeId id = new LikeId(user.getId(), product.getId());
        Like like = likeRepository.findById(id).orElseGet(() -> Like.builder()
                .id(id)
                .user(user)
                .product(product)
                .build());

        Like saved = likeRepository.save(like);
        return toLikeResponse(saved);
    }

    @Override
    public void unlikeProduct(String userId, String productId) {
        LikeId id = new LikeId(UUID.fromString(userId), UUID.fromString(productId));
        if (!likeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Like", "id", productId + "/" + userId);
        }
        likeRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long countLikesByProduct(String productId) {
        return likeRepository.countByProductId(UUID.fromString(productId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<LikeResponse> getLikesByUser(String userId) {
        return likeRepository.findByUserId(UUID.fromString(userId)).stream()
                .map(this::toLikeResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isProductLikedByUser(String userId, String productId) {
        return likeRepository.existsById(new LikeId(UUID.fromString(userId), UUID.fromString(productId)));
    }

    @Override
    @Transactional(readOnly = true)
    public CommentSummaryResponse getCommentSummary(String productId) {
        UUID productUuid = UUID.fromString(productId);
        Double avg = reviewRepository.getAverageRatingByProductId(productUuid);
        long ratingCount = reviewRepository.countRatingsByProductId(productUuid);
        long likeCount = likeRepository.countByProductId(productUuid);

        return CommentSummaryResponse.builder()
                .productId(productId)
                .averageRating(avg == null ? 0D : avg)
                .ratingCount(ratingCount)
                .likeCount(likeCount)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductCommunityRankingResponse> getTopRatedProducts(int limit) {
        int safeLimit = normalizeLimit(limit);
        return reviewRepository.findTopRatedProductStats(PageRequest.of(0, safeLimit)).stream()
                .map(stat -> mapTopRatedStat(stat))
                .filter(item -> item != null)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductCommunityRankingResponse> getMostLikedProducts(int limit) {
        int safeLimit = normalizeLimit(limit);
        return likeRepository.findTopLikedProductStats(PageRequest.of(0, safeLimit)).stream()
                .map(stat -> mapTopLikedStat(stat))
                .filter(item -> item != null)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CommentResponse> getLatestCommentsForModeration(boolean unreadOnly, Pageable pageable) {
        Page<Review> page = unreadOnly
                ? reviewRepository.findByReviewTypeAndIsReadByStaffFalseOrderByCreatedAtDesc(REVIEW_TYPE_COMMENT, pageable)
                : reviewRepository.findByReviewTypeOrderByCreatedAtDesc(REVIEW_TYPE_COMMENT, pageable);

        return page.map(review -> toCommentResponse(review, null, true));
    }

    @Override
    @Transactional(readOnly = true)
    public long countUnreadComments() {
        return reviewRepository.countByReviewTypeAndIsReadByStaffFalse(REVIEW_TYPE_COMMENT);
    }

    @Override
    public void markCommentAsRead(String commentId) {
        Review review = reviewRepository.findById(UUID.fromString(commentId))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));
        if (!Boolean.TRUE.equals(review.getIsReadByStaff())) {
            review.setIsReadByStaff(true);
            reviewRepository.save(review);
        }
    }

    @Override
    public CommentResponse replyToComment(String commentId, String staffUserId, String reply) {
        Review review = reviewRepository.findById(UUID.fromString(commentId))
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));

        User staff = findUser(staffUserId);
        String cleanedReply = reply == null ? "" : reply.trim();
        if (cleanedReply.isBlank()) {
            throw new IllegalArgumentException("Reply content must not be blank");
        }

        review.setStaffReply(cleanedReply);
        review.setStaffRepliedAt(OffsetDateTime.now());
        review.setStaffRepliedBy(extractUserName(staff));
        review.setIsReadByStaff(true);

        Review saved = reviewRepository.save(review);
        return toCommentResponse(saved, null, true);
    }

    private User findUser(String userId) {
        return userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private Product findProduct(String productId) {
        return productRepository.findById(UUID.fromString(productId))
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
    }

        private CommentResponse toCommentResponse(Review review, String currentUserId, boolean managerView) {
        String reviewUserId = review.getUser() != null && review.getUser().getId() != null
            ? review.getUser().getId().toString()
            : null;
        boolean canDelete = managerView || (currentUserId != null && currentUserId.equals(reviewUserId));

        return CommentResponse.builder()
                .id(review.getId().toString())
            .userId(reviewUserId)
            .userName(extractUserName(review))
            .productId(review.getProduct() != null && review.getProduct().getId() != null
                ? review.getProduct().getId().toString()
                : null)
            .productName(review.getProduct() != null ? review.getProduct().getName() : null)
                .content(review.getComment())
            .rating(review.getRating())
            .type(review.getReviewType() != null ? review.getReviewType() : "COMMENT")
            .createDate(review.getCreatedAt() != null ? review.getCreatedAt().toString() : null)
            .isReadByStaff(Boolean.TRUE.equals(review.getIsReadByStaff()))
            .staffReply(review.getStaffReply())
            .staffRepliedBy(review.getStaffRepliedBy())
            .staffRepliedAt(review.getStaffRepliedAt() != null ? review.getStaffRepliedAt().toString() : null)
            .userAvatar(review.getUser() != null ? review.getUser().getAvatar() : null)
            .canDelete(canDelete)
                .build();
    }

    private LikeResponse toLikeResponse(Like like) {
        return LikeResponse.builder()
                .userId(like.getUser() != null && like.getUser().getId() != null ? like.getUser().getId().toString() : null)
                .productId(like.getProduct() != null && like.getProduct().getId() != null ? like.getProduct().getId().toString() : null)
                .build();
    }

    private int normalizeLimit(int limit) {
        if (limit <= 0) {
            return 8;
        }
        return Math.min(limit, 24);
    }

    private ProductCommunityRankingResponse mapTopRatedStat(Object[] stat) {
        if (stat == null || stat.length < 3 || stat[0] == null) {
            return null;
        }

        UUID productId = (UUID) stat[0];
        Long ratingCount = toLong(stat[2]);
        Double averageRating = toDouble(stat[1]);

        ProductResponse product = toProductResponse(productId);
        if (product == null) {
            return null;
        }

        return ProductCommunityRankingResponse.builder()
                .product(product)
                .averageRating(averageRating)
                .ratingCount(ratingCount)
                .likeCount(likeRepository.countByProductId(productId))
                .build();
    }

    private ProductCommunityRankingResponse mapTopLikedStat(Object[] stat) {
        if (stat == null || stat.length < 2 || stat[0] == null) {
            return null;
        }

        UUID productId = (UUID) stat[0];
        Long likeCount = toLong(stat[1]);
        ProductResponse product = toProductResponse(productId);
        if (product == null) {
            return null;
        }

        Double averageRating = reviewRepository.getAverageRatingByProductId(productId);
        long ratingCount = reviewRepository.countByProductId(productId);

        return ProductCommunityRankingResponse.builder()
                .product(product)
                .averageRating(averageRating == null ? 0D : averageRating)
                .ratingCount(ratingCount)
                .likeCount(likeCount)
                .build();
    }

    private ProductResponse toProductResponse(UUID productId) {
        try {
            return productService.getProductById(productId.toString());
        } catch (Exception ex) {
            return null;
        }
    }

    private Long toLong(Object value) {
        return value instanceof Number number ? number.longValue() : 0L;
    }

    private Double toDouble(Object value) {
        return value instanceof Number number ? number.doubleValue() : 0D;
    }

    private String extractUserName(Review review) {
        if (review.getUser() == null) {
            return "Anonymous";
        }
        String username = review.getUser().getUsername();
        if (username != null && !username.isBlank()) {
            return username;
        }
        String email = review.getUser().getEmail();
        return (email != null && !email.isBlank()) ? email : "Anonymous";
    }

    private String extractUserName(User user) {
        if (user == null) {
            return "Anonymous";
        }
        String username = user.getUsername();
        if (username != null && !username.isBlank()) {
            return username;
        }
        String email = user.getEmail();
        return (email != null && !email.isBlank()) ? email : "Anonymous";
    }
}
