package com.example.review.service;

import com.example.review.dto.CommentResponse;
import com.example.review.dto.CommentSummaryResponse;
import com.example.review.dto.CreateCommentRequest;
import com.example.review.dto.CreateRatingRequest;
import com.example.review.dto.LikeResponse;
import com.example.review.dto.ProductCommunityRankingResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface CommunityService {

    CommentResponse createComment(String userId, CreateCommentRequest request);

    /**
     * Submit a star rating for a product.
     * Requires the product to have been delivered (DELIVERED/COMPLETED/PAID).
     * One rating per user per product. Throws BusinessException if already rated.
     */
    CommentResponse createRating(String userId, CreateRatingRequest request);

    /** Get ratings-only for a product (reviewType = RATING). */
    List<CommentResponse> getRatingsByProduct(String productId);

    List<CommentResponse> getCommentsByProduct(String productId);

    List<CommentResponse> getCommentsByUser(String userId);

    void deleteComment(String commentId, String userId, boolean managerOverride);

    LikeResponse likeProduct(String userId, String productId);

    void unlikeProduct(String userId, String productId);

    long countLikesByProduct(String productId);

    List<LikeResponse> getLikesByUser(String userId);

    boolean isProductLikedByUser(String userId, String productId);

    CommentSummaryResponse getCommentSummary(String productId);

    List<ProductCommunityRankingResponse> getTopRatedProducts(int limit);

    List<ProductCommunityRankingResponse> getMostLikedProducts(int limit);

    Page<CommentResponse> getLatestCommentsForModeration(boolean unreadOnly, Pageable pageable);

    long countUnreadComments();

    void markCommentAsRead(String commentId);

    CommentResponse replyToComment(String commentId, String staffUserId, String reply);
}
