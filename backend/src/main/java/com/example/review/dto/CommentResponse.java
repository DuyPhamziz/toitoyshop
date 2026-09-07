package com.example.review.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CommentResponse {

    private String id;
    private String userId;
    private String userName;
    private String userAvatar;
    private String productId;
    private String productName;
    private String content;
    private Integer rating;
    private String type; // "COMMENT" or "RATING"
    private String createDate;
    private Boolean isReadByStaff;
    private String staffReply;
    private String staffRepliedAt;
    private String staffRepliedBy;
    private Boolean canDelete;
}
