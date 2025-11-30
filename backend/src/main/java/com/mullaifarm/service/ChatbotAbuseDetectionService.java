package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Service to detect chatbot abuse patterns
 * Detects spam, repeated messages, and malicious content
 */
@Service
@Slf4j
public class ChatbotAbuseDetectionService {
    
    @Value("${app.chatbot.abuse.max-repeated-messages:5}")
    private int maxRepeatedMessages;
    
    @Value("${app.chatbot.abuse.max-similar-messages:10}")
    private int maxSimilarMessages;
    
    @Value("${app.chatbot.abuse.min-message-length:3}")
    private int minMessageLength;
    
    @Value("${app.chatbot.abuse.max-message-length:2000}")
    private int maxMessageLength;
    
    // Store recent messages per identifier
    private final Map<String, List<MessageRecord>> messageHistory = new ConcurrentHashMap<>();
    
    // Patterns to detect spam/abuse
    private static final List<Pattern> SPAM_PATTERNS = Arrays.asList(
            Pattern.compile("(?i)(spam|test|test|test)"), // Repeated words
            Pattern.compile("(?i)(http://|https://|www\\.).{0,10}(bit\\.ly|tinyurl|short\\.link)"), // URL shorteners
            Pattern.compile("(?i)(buy|sell|cheap|discount|free).{0,20}(now|today|limited)"), // Spam keywords
            Pattern.compile("([a-zA-Z])\\1{4,}"), // Repeated characters (aaaaa)
            Pattern.compile("(.)\\1{10,}") // Same character repeated 10+ times
    );
    
    // Cleanup interval
    private long lastCleanup = System.currentTimeMillis();
    private static final long CLEANUP_INTERVAL = 10 * 60 * 1000; // 10 minutes
    private static final long MESSAGE_HISTORY_TTL = 3600000; // 1 hour
    
    /**
     * Check if message is abusive
     * @param identifier User ID or IP address
     * @param message User message
     * @return AbuseDetectionResult
     */
    public AbuseDetectionResult detectAbuse(String identifier, String message) {
        cleanupOldEntries();
        
        // Basic validation
        if (message == null || message.trim().isEmpty()) {
            return new AbuseDetectionResult(false, "Message cannot be empty.");
        }
        
        String trimmedMessage = message.trim();
        
        // Check length
        if (trimmedMessage.length() < minMessageLength) {
            return new AbuseDetectionResult(false, "Message is too short.");
        }
        
        if (trimmedMessage.length() > maxMessageLength) {
            return new AbuseDetectionResult(false, "Message is too long. Please keep it under " + (maxMessageLength / 4) + " words.");
        }
        
        // Check for spam patterns
        for (Pattern pattern : SPAM_PATTERNS) {
            if (pattern.matcher(trimmedMessage).find()) {
                log.warn("🚫 Spam pattern detected for {}: {}", identifier, trimmedMessage.substring(0, Math.min(50, trimmedMessage.length())));
                return new AbuseDetectionResult(false, "Message contains inappropriate content.");
            }
        }
        
        // Check for repeated messages
        List<MessageRecord> history = messageHistory.computeIfAbsent(identifier, k -> new ArrayList<>());
        String normalizedMessage = normalizeMessage(trimmedMessage);
        
        int repeatedCount = 0;
        long now = System.currentTimeMillis();
        for (MessageRecord record : history) {
            if (now - record.timestamp < 300000) { // Last 5 minutes
                if (normalizeMessage(record.message).equals(normalizedMessage)) {
                    repeatedCount++;
                }
            }
        }
        
        if (repeatedCount >= maxRepeatedMessages) {
            log.warn("🚫 Too many repeated messages for {}: {} times", identifier, repeatedCount + 1);
            return new AbuseDetectionResult(false, "Please avoid sending the same message repeatedly.");
        }
        
        // Check for similar messages (fuzzy matching)
        int similarCount = 0;
        for (MessageRecord record : history) {
            if (now - record.timestamp < 600000) { // Last 10 minutes
                if (calculateSimilarity(normalizedMessage, normalizeMessage(record.message)) > 0.8) {
                    similarCount++;
                }
            }
        }
        
        if (similarCount >= maxSimilarMessages) {
            log.warn("🚫 Too many similar messages for {}: {} similar messages", identifier, similarCount + 1);
            return new AbuseDetectionResult(false, "Please try asking different questions.");
        }
        
        // Check for rapid-fire messages
        if (!history.isEmpty()) {
            MessageRecord lastMessage = history.get(history.size() - 1);
            long timeSinceLastMessage = now - lastMessage.timestamp;
            if (timeSinceLastMessage < 1000) { // Less than 1 second
                log.warn("🚫 Rapid-fire message detected for {}: {}ms since last message", identifier, timeSinceLastMessage);
                return new AbuseDetectionResult(false, "Please wait a moment before sending another message.");
            }
        }
        
        // All checks passed - record message
        history.add(new MessageRecord(trimmedMessage, now));
        
        // Keep only recent messages (last hour)
        history.removeIf(record -> now - record.timestamp > MESSAGE_HISTORY_TTL);
        
        return new AbuseDetectionResult(true, null);
    }
    
    /**
     * Normalize message for comparison (lowercase, remove extra spaces)
     */
    private String normalizeMessage(String message) {
        return message.toLowerCase()
                .replaceAll("\\s+", " ")
                .replaceAll("[^a-z0-9\\s]", "")
                .trim();
    }
    
    /**
     * Calculate similarity between two messages (simple Levenshtein-based)
     */
    private double calculateSimilarity(String s1, String s2) {
        if (s1.equals(s2)) return 1.0;
        if (s1.length() == 0 || s2.length() == 0) return 0.0;
        
        int maxLen = Math.max(s1.length(), s2.length());
        int distance = levenshteinDistance(s1, s2);
        return 1.0 - ((double) distance / maxLen);
    }
    
    /**
     * Calculate Levenshtein distance
     */
    private int levenshteinDistance(String s1, String s2) {
        int[][] dp = new int[s1.length() + 1][s2.length() + 1];
        
        for (int i = 0; i <= s1.length(); i++) {
            for (int j = 0; j <= s2.length(); j++) {
                if (i == 0) {
                    dp[i][j] = j;
                } else if (j == 0) {
                    dp[i][j] = i;
                } else {
                    dp[i][j] = Math.min(
                            Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                            dp[i - 1][j - 1] + (s1.charAt(i - 1) == s2.charAt(j - 1) ? 0 : 1)
                    );
                }
            }
        }
        
        return dp[s1.length()][s2.length()];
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
        
        messageHistory.entrySet().removeIf(entry -> {
            entry.getValue().removeIf(record -> now - record.timestamp > MESSAGE_HISTORY_TTL);
            return entry.getValue().isEmpty();
        });
        
        log.debug("🧹 Abuse detection cleanup: {} active identifiers", messageHistory.size());
    }
    
    // Inner classes
    private static class MessageRecord {
        final String message;
        final long timestamp;
        
        MessageRecord(String message, long timestamp) {
            this.message = message;
            this.timestamp = timestamp;
        }
    }
    
    public static class AbuseDetectionResult {
        public final boolean allowed;
        public final String reason;
        
        public AbuseDetectionResult(boolean allowed, String reason) {
            this.allowed = allowed;
            this.reason = reason;
        }
    }
}

