package com.example.customer;

import com.example.auth.entity.User;
import com.example.auth.repository.UserRepository;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import com.example.order.repository.OrderRepository;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import com.example.product.service.ProductService;
import com.example.review.dto.CommentResponse;
import com.example.review.dto.CreateCommentRequest;
import com.example.review.dto.CreateRatingRequest;
import com.example.review.dto.LikeResponse;
import com.example.review.entity.Like;
import com.example.review.entity.LikeId;
import com.example.review.entity.Review;
import com.example.review.repository.LikeRepository;
import com.example.review.repository.ReviewRepository;
import com.example.review.service.CommunityServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CommunityCustomerFlowTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private LikeRepository likeRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductService productService;
    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private CommunityServiceImpl communityService;

    private UUID userId;
    private UUID productId;
    private User user;
    private Product product;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        productId = UUID.randomUUID();

        user = User.builder()
                .id(userId)
                .username("Gia Huy")
                .email("huy@example.com")
                .build();

        product = Product.builder()
                .id(productId)
                .name("Gundam Aerial 1/144")
                .build();
    }

    @Test
    void tcCommunity01_createComment_shouldSucceedWithoutPurchase() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(UUID.randomUUID());
            return r;
        });

        CreateCommentRequest request = new CreateCommentRequest();
        request.setProductId(productId.toString());
        request.setContent("Mo hinh qua dep, dong goi ky luong!");

        CommentResponse response = communityService.createComment(userId.toString(), request);

        assertNotNull(response);
        assertEquals("Mo hinh qua dep, dong goi ky luong!", response.getContent());
        assertEquals("COMMENT", response.getType());
        assertEquals("Gia Huy", response.getUserName());
        verify(reviewRepository).save(any(Review.class));
    }

    @Test
    void tcCommunity02_createRating_purchasedUser_shouldSucceed() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(orderRepository.hasUserPurchasedProduct(eq(userId), eq(productId), any())).thenReturn(true);
        when(reviewRepository.countRatingByUserIdAndProductId(userId, productId)).thenReturn(0L);
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(UUID.randomUUID());
            return r;
        });

        CreateRatingRequest request = new CreateRatingRequest();
        request.setProductId(productId.toString());
        request.setRating(5);

        CommentResponse response = communityService.createRating(userId.toString(), request);

        assertNotNull(response);
        assertEquals(5, response.getRating());
        assertEquals("RATING", response.getType());
        verify(reviewRepository).save(any(Review.class));
    }

    @Test
    void tcCommunity03_createRating_notPurchasedUser_shouldThrowException() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(orderRepository.hasUserPurchasedProduct(eq(userId), eq(productId), any())).thenReturn(false);

        CreateRatingRequest request = new CreateRatingRequest();
        request.setProductId(productId.toString());
        request.setRating(5);

        BusinessException ex = assertThrows(BusinessException.class, () ->
                communityService.createRating(userId.toString(), request)
        );

        assertEquals("REVIEW_NOT_ALLOWED", ex.getCode());
        verify(reviewRepository, never()).save(any(Review.class));
    }

    @Test
    void tcCommunity04_createRating_duplicateRating_shouldThrowException() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(orderRepository.hasUserPurchasedProduct(eq(userId), eq(productId), any())).thenReturn(true);
        when(reviewRepository.countRatingByUserIdAndProductId(userId, productId)).thenReturn(1L);

        CreateRatingRequest request = new CreateRatingRequest();
        request.setProductId(productId.toString());
        request.setRating(4);

        BusinessException ex = assertThrows(BusinessException.class, () ->
                communityService.createRating(userId.toString(), request)
        );

        assertEquals("REVIEW_ALREADY_EXISTS", ex.getCode());
        verify(reviewRepository, never()).save(any(Review.class));
    }

    @Test
    void tcCommunity05_likeAndUnlikeProduct_shouldWork() {
        LikeId likeId = new LikeId(userId, productId);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(likeRepository.findById(likeId)).thenReturn(Optional.empty());
        when(likeRepository.save(any(Like.class))).thenAnswer(inv -> inv.getArgument(0));

        LikeResponse likeResponse = communityService.likeProduct(userId.toString(), productId.toString());
        assertNotNull(likeResponse);
        assertEquals(productId.toString(), likeResponse.getProductId());
        assertEquals(userId.toString(), likeResponse.getUserId());

        // Test unlike
        when(likeRepository.existsById(likeId)).thenReturn(true);
        communityService.unlikeProduct(userId.toString(), productId.toString());
        verify(likeRepository).deleteById(likeId);
    }

    @Test
    void tcCommunity06_replyToComment_staffShouldUpdateReplyAndMarkAsRead() {
        UUID commentId = UUID.randomUUID();
        UUID staffId = UUID.randomUUID();
        User staffUser = User.builder().id(staffId).username("Admin ToyToi").email("admin@toytoi.com").build();

        Review existingReview = Review.builder()
                .id(commentId)
                .user(user)
                .product(product)
                .comment("San pham co san khong shop?")
                .isReadByStaff(false)
                .build();

        when(reviewRepository.findById(commentId)).thenReturn(Optional.of(existingReview));
        when(userRepository.findById(staffId)).thenReturn(Optional.of(staffUser));
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));

        CommentResponse response = communityService.replyToComment(
                commentId.toString(),
                staffId.toString(),
                "San pham dang san hang ban nhe!"
        );

        assertNotNull(response);
        assertEquals("San pham dang san hang ban nhe!", existingReview.getStaffReply());
        assertEquals("Admin ToyToi", existingReview.getStaffRepliedBy());
        assertTrue(existingReview.getIsReadByStaff());
    }

    @Test
    void tcCommunity07_deleteComment_unauthorizedUser_shouldThrowException() {
        UUID commentId = UUID.randomUUID();
        Review review = Review.builder()
                .id(commentId)
                .user(user)
                .product(product)
                .comment("Binh luan cua user A")
                .build();

        when(reviewRepository.findById(commentId)).thenReturn(Optional.of(review));

        UUID otherUserId = UUID.randomUUID();
        assertThrows(ResourceNotFoundException.class, () ->
                communityService.deleteComment(commentId.toString(), otherUserId.toString(), false)
        );

        verify(reviewRepository, never()).delete(any(Review.class));
    }
}
