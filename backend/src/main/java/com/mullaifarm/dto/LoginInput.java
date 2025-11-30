package com.mullaifarm.dto;

import lombok.Data;

@Data
public class LoginInput {
    private String email;
    private String password;
    private String turnstileToken; // Cloudflare Turnstile token for bot detection
}

