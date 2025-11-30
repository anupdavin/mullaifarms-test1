package com.mullaifarm.dto;

import lombok.Data;

@Data
public class ResetPasswordInput {
    private String token; // Password reset token
    private String newPassword;
    private String turnstileToken; // Cloudflare Turnstile token for bot detection
}

