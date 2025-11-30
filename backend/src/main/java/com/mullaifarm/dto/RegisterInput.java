package com.mullaifarm.dto;

import lombok.Data;

@Data
public class RegisterInput {
    private String email;
    private String password;
    private String name;
    private String turnstileToken; // Cloudflare Turnstile token for bot detection
}

