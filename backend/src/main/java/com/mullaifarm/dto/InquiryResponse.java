package com.mullaifarm.dto;

import lombok.Data;

@Data
public class InquiryResponse {
    private String id;
    private String puppyId;
    private String name;
    private String email;
    private String phone;
    private String message;
    private String status;
    private String createdAt;
    private String whatsappUrl; // WhatsApp URL for admin contact
}

