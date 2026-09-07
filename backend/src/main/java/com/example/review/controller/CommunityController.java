package com.example.review.controller;

import com.example.common.dto.ApiResponse;
import com.example.review.dto.CommentResponse;
import com.example.review.dto.CommentSummaryResponse;
import com.example.review.dto.CreateCommentRequest;
import com.example.review.dto.CreateRatingRequest;
import com.example.review.dto.LikeResponse;
import com.example.review.dto.ProductCommunityRankingResponse;
import com.example.review.dto.StaffReplyRequest;
import com.example.review.service.CommunityService;
import com.example.security.AccessControlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;
    private final AccessControlService accessControlService;

    @PostMapping("/comments")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<CommentResponse>> createComment(
            @Valid @RequestBody CreateCommentRequest request) {
        String userId = accessControlService.getCurrentUserIdStr();
        if (userId == null) {
            throw new AccessDeniedException("Not authenticated");
        }
        return ResponseEntity.ok(ApiResponse.success("Comment created", communityService.createComment(userId, request)));
    }

    /**
     * Submit a star rating for a product.
     * Requires the product to have been delivered (DELIVERED/COMPLETED/PAID).
     * One rating per user per product.
     */
    @PostMapping("/ratings")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<CommentResponse>> createRating(
            @Valid @RequestBody CreateRatingRequest request) {
        String userId = accessControlService.getCurrentUserIdStr();
        if (userId == null) {
            throw new AccessDeniedException("Not authenticated");
        }
        return ResponseEntity.ok(ApiResponse.success("Rating submitted", communityService.createRating(userId, request)));
    }

    /**
     * Get ratings-only (reviewType = RATING) for a product.
     */
    @GetMapping("/ratings/product/{productId}")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getRatingsByProduct(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(communityService.getRatingsByProduct(productId)));
    }

    @GetMapping("/comments/product/{productId}")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getCommentsByProduct(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(communityService.getCommentsByProduct(productId)));
    }

    @GetMapping("/comments/user/{userId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getCommentsByUser(@PathVariable String userId) {
        if (!accessControlService.isCurrentUser(userId)) {
            throw new AccessDeniedException("Customers can only view their own comments");
        }
        return ResponseEntity.ok(ApiResponse.success(communityService.getCommentsByUser(userId)));
    }

    @DeleteMapping("/comments/{commentId}")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteComment(
            @PathVariable String commentId,
            @RequestHeader(value = "X-User-Id", required = false) String userId) {
        boolean managerOverride = accessControlService.isStaff() || accessControlService.isAdmin();
        if (!managerOverride && (userId == null || !accessControlService.isCurrentUser(userId))) {
            throw new AccessDeniedException("Customers can only delete their own comments");
        }
        String actorId = userId;
        if (actorId == null && accessControlService.getCurrentUserId() != null) {
            actorId = accessControlService.getCurrentUserId().toString();
        }
        communityService.deleteComment(commentId, actorId, managerOverride);
        return ResponseEntity.ok(ApiResponse.success("Comment deleted", null));
    }

    @PostMapping("/likes/{productId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<LikeResponse>> likeProduct(
            @PathVariable String productId) {
        String userId = accessControlService.getCurrentUserIdStr();
        if (userId == null) {
            throw new AccessDeniedException("Not authenticated");
        }
        return ResponseEntity.ok(ApiResponse.success("Liked", communityService.likeProduct(userId, productId)));
    }

    @DeleteMapping("/likes/{productId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Void>> unlikeProduct(
            @PathVariable String productId) {
        String userId = accessControlService.getCurrentUserIdStr();
        if (userId == null) {
            throw new AccessDeniedException("Not authenticated");
        }
        communityService.unlikeProduct(userId, productId);
        return ResponseEntity.ok(ApiResponse.success("Unliked", null));
    }

    @GetMapping("/likes/product/{productId}/count")
    public ResponseEntity<ApiResponse<Long>> countLikesByProduct(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(communityService.countLikesByProduct(productId)));
    }

    @GetMapping("/likes/user/{userId}/product/{productId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Boolean>> isLikedByUser(
            @PathVariable String userId,
            @PathVariable String productId) {
        if (!accessControlService.isCurrentUser(userId)) {
            throw new AccessDeniedException("Customers can only view their own likes");
        }
        return ResponseEntity.ok(ApiResponse.success(communityService.isProductLikedByUser(userId, productId)));
    }

    @GetMapping("/likes/user/{userId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<LikeResponse>>> getLikesByUser(@PathVariable String userId) {
        if (!accessControlService.isCurrentUser(userId)) {
            throw new AccessDeniedException("Customers can only view their own likes");
        }
        return ResponseEntity.ok(ApiResponse.success(communityService.getLikesByUser(userId)));
    }

    @GetMapping("/comments/product/{productId}/summary")
    public ResponseEntity<ApiResponse<CommentSummaryResponse>> getCommentSummary(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success(communityService.getCommentSummary(productId)));
    }

    @GetMapping("/community/top-rated-products")
    public ResponseEntity<ApiResponse<List<ProductCommunityRankingResponse>>> getTopRatedProducts(
            @RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.success(communityService.getTopRatedProducts(limit)));
    }

    @GetMapping("/community/most-liked-products")
    public ResponseEntity<ApiResponse<List<ProductCommunityRankingResponse>>> getMostLikedProducts(
            @RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ApiResponse.success(communityService.getMostLikedProducts(limit)));
    }

    @GetMapping("/comments/moderation")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<Page<CommentResponse>>> getLatestCommentsForModeration(
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        return ResponseEntity.ok(ApiResponse.success(communityService.getLatestCommentsForModeration(unreadOnly, pageable)));
    }

    @GetMapping("/comments/moderation/unread-count")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<Long>> countUnreadComments() {
        return ResponseEntity.ok(ApiResponse.success(communityService.countUnreadComments()));
    }

    @PatchMapping("/comments/{commentId}/read")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> markCommentAsRead(@PathVariable String commentId) {
        communityService.markCommentAsRead(commentId);
        return ResponseEntity.ok(ApiResponse.success("Comment marked as read", null));
    }

    @PatchMapping("/comments/{commentId}/reply")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ApiResponse<CommentResponse>> replyToComment(
            @PathVariable String commentId,
            @Valid @RequestBody StaffReplyRequest request) {
        if (accessControlService.getCurrentUserId() == null) {
            throw new AccessDeniedException("Missing authenticated staff user");
        }
        CommentResponse updated = communityService.replyToComment(
                commentId,
                accessControlService.getCurrentUserId().toString(),
                request.getReply()
        );
        return ResponseEntity.ok(ApiResponse.success("Reply submitted", updated));
    }
}
