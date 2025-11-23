package com.mullaifarm.dto;

import lombok.Data;

@Data
public class InquiryInput {
    private String puppyId;
    private String name;
    private String email;
    private String phone;
    private String message;
}

