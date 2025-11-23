package com.mullaifarm.dto;

import com.mullaifarm.entity.User;
import lombok.Data;

@Data
public class AuthResponse {
    private String token;
    private User user;
}

