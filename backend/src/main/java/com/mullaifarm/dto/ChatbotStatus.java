package com.mullaifarm.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatbotStatus {
    private Boolean enabled;
    private String mode;
    private String model;
}

