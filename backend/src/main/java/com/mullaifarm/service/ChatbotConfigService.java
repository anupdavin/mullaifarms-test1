package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class ChatbotConfigService {
    
    @Value("${app.chatbot.enabled:true}")
    private boolean defaultEnabled;
    
    // In-memory state (can be persisted to database later)
    private volatile boolean enabled = true;
    
    public ChatbotConfigService() {
        // Initialize from default
        this.enabled = true;
    }
    
    public boolean isEnabled() {
        return enabled;
    }
    
    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
        log.info("🤖 Chatbot {} by admin", enabled ? "ENABLED" : "DISABLED");
    }
    
    public void toggle() {
        this.enabled = !this.enabled;
        log.info("🤖 Chatbot toggled to: {}", enabled ? "ENABLED" : "DISABLED");
    }
}

