package com.example.review.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StaffReplyRequest {

    @NotBlank
    private String reply;
}
