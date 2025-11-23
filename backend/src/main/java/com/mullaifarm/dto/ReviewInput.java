package com.mullaifarm.dto;

import lombok.Data;

@Data
public class ReviewInput {
    private String puppyId;
    private String customerName;
    private String customerEmail;
    private Integer rating;
    private String comment;
    private String imageUrl;
}

