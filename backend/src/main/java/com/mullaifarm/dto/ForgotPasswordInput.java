package com.mullaifarm.dto;

import lombok.Data;

@Data
public class ForgotPasswordInput {
    private String email;
    private String turnstileToken; // Cloudflare Turnstile token for bot detection
}

