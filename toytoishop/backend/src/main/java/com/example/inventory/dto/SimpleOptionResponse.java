package com.example.inventory.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SimpleOptionResponse {

    private String id;
    private String label;
}
