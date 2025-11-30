package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service to manage conversation context (message history)
 * Maintains context for better AI responses while preventing abuse
 */
@Service
@Slf4j
public class ChatbotContextService {
    
    @Value("${app.chatbot.context.max-messages:10}")
    private int maxContextMessages;
    
    @Value("${app.chatbot.context.ttl-minutes:30}")
    private int contextTtlMinutes;
    
    // Store conversation context per identifier
    // Key: "user:{userId}" or "ip:{ipAddress}"
    private final Map<String, ConversationContext> contextStore = new ConcurrentHashMap<>();
    
    // Cleanup interval
    private long lastCleanup = System.currentTimeMillis();
    private static final long CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes
    
    /**
     * Get conversation context for identifier
     * @param identifier User ID or IP address
     * @param isAuthenticated Whether user is authenticated
     * @return List of messages (system, user, assistant pairs)
     */
    public List<MessageContext> getContext(String identifier, boolean isAuthenticated) {
        cleanupOldEntries();
        
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        ConversationContext context = contextStore.get(key);
        
        if (context == null || context.messages.isEmpty()) {
            return new ArrayList<>();
        }
        
        // Return last N messages
        int startIndex = Math.max(0, context.messages.size() - maxContextMessages);
        return new ArrayList<>(context.messages.subList(startIndex, context.messages.size()));
    }
    
    /**
     * Add message to context
     * @param identifier User ID or IP address
     * @param isAuthenticated Whether user is authenticated
     * @param role Message role (user or assistant)
     * @param content Message content
     */
    public void addMessage(String identifier, boolean isAuthenticated, String role, String content) {
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        ConversationContext context = contextStore.computeIfAbsent(key, k -> new ConversationContext());
        
        context.messages.add(new MessageContext(role, content, System.currentTimeMillis()));
        context.lastAccess = System.currentTimeMillis();
        
        // Keep only recent messages
        if (context.messages.size() > maxContextMessages * 2) {
            // Keep last maxContextMessages
            int startIndex = context.messages.size() - maxContextMessages;
            context.messages = new ArrayList<>(context.messages.subList(startIndex, context.messages.size()));
        }
        
        log.debug("📝 Added message to context for {}: {} messages", identifier, context.messages.size());
    }
    
    /**
     * Clear context for identifier
     */
    public void clearContext(String identifier, boolean isAuthenticated) {
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        contextStore.remove(key);
        log.debug("🗑️ Cleared context for {}", identifier);
    }
    
    /**
     * Cleanup old entries
     */
    private void cleanupOldEntries() {
        long now = System.currentTimeMillis();
        if (now - lastCleanup < CLEANUP_INTERVAL) {
            return;
        }
        
        lastCleanup = now;
        long expirationTime = contextTtlMinutes * 60 * 1000;
        
        contextStore.entrySet().removeIf(entry -> {
            ConversationContext context = entry.getValue();
            if (now - context.lastAccess > expirationTime) {
                return true;
            }
            // Also remove old messages from context
            context.messages.removeIf(msg -> now - msg.timestamp > expirationTime);
            return context.messages.isEmpty();
        });
        
        log.debug("🧹 Context cleanup: {} active conversations", contextStore.size());
    }
    
    // Inner classes
    private static class ConversationContext {
        List<MessageContext> messages = new ArrayList<>();
        long lastAccess = System.currentTimeMillis();
    }
    
    public static class MessageContext {
        public final String role; // "system", "user", or "assistant"
        public final String content;
        public final long timestamp;
        
        public MessageContext(String role, String content, long timestamp) {
            this.role = role;
            this.content = content;
            this.timestamp = timestamp;
        }
    }
}

