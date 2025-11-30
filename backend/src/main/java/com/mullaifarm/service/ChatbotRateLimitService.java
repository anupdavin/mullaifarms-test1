package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Service to track chatbot usage, rate limits, and costs per user/IP
 * Prevents abuse and overspending
 */
@Service
@Slf4j
public class ChatbotRateLimitService {
    
    // Rate limit configuration (configurable via properties)
    @Value("${app.chatbot.rate-limit.per-minute:20}")
    private int requestsPerMinute;
    
    @Value("${app.chatbot.rate-limit.per-hour:100}")
    private int requestsPerHour;
    
    @Value("${app.chatbot.rate-limit.per-day:500}")
    private int requestsPerDay;
    
    @Value("${app.chatbot.cost-limit.daily-usd:10.0}")
    private double dailyCostLimitUSD;
    
    @Value("${app.chatbot.cost-limit.monthly-usd:200.0}")
    private double monthlyCostLimitUSD;
    
    // Token limits
    @Value("${app.chatbot.token-limit.max-input:500}")
    private int maxInputTokens;
    
    @Value("${app.chatbot.token-limit.max-output:300}")
    private int maxOutputTokens;
    
    // Cost per token (GPT-5-nano pricing)
    private static final double COST_PER_INPUT_TOKEN = 0.05 / 1_000_000.0; // $0.05 per 1M tokens
    private static final double COST_PER_OUTPUT_TOKEN = 0.40 / 1_000_000.0; // $0.40 per 1M tokens
    
    // In-memory storage (for production, use Redis)
    // Key format: "user:{userId}" or "ip:{ipAddress}"
    private final Map<String, UserRateLimit> rateLimitStore = new ConcurrentHashMap<>();
    private final Map<String, DailyUsage> dailyUsageStore = new ConcurrentHashMap<>();
    private final Map<String, MonthlyUsage> monthlyUsageStore = new ConcurrentHashMap<>();
    
    // Cleanup interval
    private long lastCleanup = System.currentTimeMillis();
    private static final long CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes
    
    /**
     * Check if request is allowed and track usage
     * @param identifier User ID (if authenticated) or IP address
     * @param isAuthenticated Whether user is authenticated
     * @param inputTokens Estimated input tokens
     * @return RateLimitResult with allowed status and reason if denied
     */
    public RateLimitResult checkAndTrack(String identifier, boolean isAuthenticated, int inputTokens) {
        cleanupOldEntries();
        
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        long now = System.currentTimeMillis();
        
        // Get or create rate limit tracker
        UserRateLimit rateLimit = rateLimitStore.computeIfAbsent(key, k -> new UserRateLimit(now));
        
        // Check per-minute limit
        if (now - rateLimit.minuteWindowStart > 60000) {
            rateLimit.minuteWindowStart = now;
            rateLimit.minuteCount.set(0);
        }
        if (rateLimit.minuteCount.get() >= requestsPerMinute) {
            log.warn("🚫 Rate limit exceeded: {} requests per minute for {}", requestsPerMinute, identifier);
            return new RateLimitResult(false, "Too many requests. Please wait a moment before trying again.");
        }
        
        // Check per-hour limit
        if (now - rateLimit.hourWindowStart > 3600000) {
            rateLimit.hourWindowStart = now;
            rateLimit.hourCount.set(0);
        }
        if (rateLimit.hourCount.get() >= requestsPerHour) {
            log.warn("🚫 Rate limit exceeded: {} requests per hour for {}", requestsPerHour, identifier);
            return new RateLimitResult(false, "Hourly limit reached. Please try again later.");
        }
        
        // Check per-day limit
        String dayKey = key + ":" + LocalDate.now();
        DailyUsage dailyUsage = dailyUsageStore.computeIfAbsent(dayKey, k -> new DailyUsage());
        if (dailyUsage.requestCount.get() >= requestsPerDay) {
            log.warn("🚫 Daily rate limit exceeded: {} requests per day for {}", requestsPerDay, identifier);
            return new RateLimitResult(false, "Daily limit reached. Please try again tomorrow.");
        }
        
        // Check token limits
        if (inputTokens > maxInputTokens) {
            log.warn("🚫 Input token limit exceeded: {} tokens (max: {}) for {}", inputTokens, maxInputTokens, identifier);
            return new RateLimitResult(false, "Message is too long. Please keep it under " + (maxInputTokens / 4) + " words.");
        }
        
        // Check daily cost limit
        double estimatedCost = estimateCost(inputTokens, maxOutputTokens);
        if (dailyUsage.getTotalCost() + estimatedCost > dailyCostLimitUSD) {
            log.warn("🚫 Daily cost limit exceeded for {}: ${} (limit: ${})", 
                    identifier, dailyUsage.getTotalCost() + estimatedCost, dailyCostLimitUSD);
            return new RateLimitResult(false, "Daily usage limit reached. Please try again tomorrow.");
        }
        
        // Check monthly cost limit
        String monthKey = key + ":" + LocalDate.now().withDayOfMonth(1);
        MonthlyUsage monthlyUsage = monthlyUsageStore.computeIfAbsent(monthKey, k -> new MonthlyUsage());
        if (monthlyUsage.getTotalCost() + estimatedCost > monthlyCostLimitUSD) {
            log.warn("🚫 Monthly cost limit exceeded for {}: ${} (limit: ${})", 
                    identifier, monthlyUsage.getTotalCost() + estimatedCost, monthlyCostLimitUSD);
            return new RateLimitResult(false, "Monthly usage limit reached. Please contact support.");
        }
        
        // All checks passed - increment counters
        rateLimit.minuteCount.incrementAndGet();
        rateLimit.hourCount.incrementAndGet();
        dailyUsage.requestCount.incrementAndGet();
        dailyUsage.addCost(estimatedCost);
        monthlyUsage.addCost(estimatedCost);
        rateLimit.lastAccess = now;
        
        log.debug("✅ Rate limit check passed for {}: {}/min, {}/hour, {}/day, cost: ${}", 
                identifier, rateLimit.minuteCount.get(), rateLimit.hourCount.get(), 
                dailyUsage.requestCount.get(), estimatedCost);
        
        return new RateLimitResult(true, null);
    }
    
    /**
     * Record actual usage after API call
     */
    public void recordUsage(String identifier, boolean isAuthenticated, int inputTokens, int outputTokens) {
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        String dayKey = key + ":" + LocalDate.now();
        String monthKey = key + ":" + LocalDate.now().withDayOfMonth(1);
        
        double actualCost = calculateCost(inputTokens, outputTokens);
        
        DailyUsage dailyUsage = dailyUsageStore.get(dayKey);
        if (dailyUsage != null) {
            // Adjust cost (we estimated before, now use actual)
            double estimatedCost = estimateCost(inputTokens, maxOutputTokens);
            double adjustment = actualCost - estimatedCost;
            if (Math.abs(adjustment) > 0.0001) { // Only adjust if significant difference
                dailyUsage.addCost(adjustment);
            }
        }
        
        MonthlyUsage monthlyUsage = monthlyUsageStore.get(monthKey);
        if (monthlyUsage != null) {
            double estimatedCost = estimateCost(inputTokens, maxOutputTokens);
            double adjustment = actualCost - estimatedCost;
            if (Math.abs(adjustment) > 0.0001) { // Only adjust if significant difference
                monthlyUsage.addCost(adjustment);
            }
        }
        
        log.debug("📊 Recorded usage for {}: {} input + {} output tokens = ${}", 
                identifier, inputTokens, outputTokens, actualCost);
    }
    
    /**
     * Estimate cost before API call
     */
    private double estimateCost(int inputTokens, int outputTokens) {
        return (inputTokens * COST_PER_INPUT_TOKEN) + (outputTokens * COST_PER_OUTPUT_TOKEN);
    }
    
    /**
     * Calculate actual cost after API call
     */
    private double calculateCost(int inputTokens, int outputTokens) {
        return (inputTokens * COST_PER_INPUT_TOKEN) + (outputTokens * COST_PER_OUTPUT_TOKEN);
    }
    
    /**
     * Get usage statistics for identifier
     */
    public UsageStats getUsageStats(String identifier, boolean isAuthenticated) {
        String key = isAuthenticated ? "user:" + identifier : "ip:" + identifier;
        String dayKey = key + ":" + LocalDate.now();
        String monthKey = key + ":" + LocalDate.now().withDayOfMonth(1);
        
        UserRateLimit rateLimit = rateLimitStore.get(key);
        DailyUsage dailyUsage = dailyUsageStore.get(dayKey);
        MonthlyUsage monthlyUsage = monthlyUsageStore.get(monthKey);
        
        return new UsageStats(
                rateLimit != null ? rateLimit.minuteCount.get() : 0,
                rateLimit != null ? rateLimit.hourCount.get() : 0,
                dailyUsage != null ? dailyUsage.requestCount.get() : 0,
                dailyUsage != null ? dailyUsage.getTotalCost() : 0.0,
                monthlyUsage != null ? monthlyUsage.getTotalCost() : 0.0
        );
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
        long expirationTime = 24 * 3600000; // 24 hours
        
        // Cleanup rate limit store
        rateLimitStore.entrySet().removeIf(entry -> 
                now - entry.getValue().lastAccess > expirationTime);
        
        // Cleanup old daily usage (keep last 7 days)
        LocalDate cutoff = LocalDate.now().minusDays(7);
        dailyUsageStore.entrySet().removeIf(entry -> {
            String[] parts = entry.getKey().split(":");
            if (parts.length >= 3) {
                try {
                    LocalDate date = LocalDate.parse(parts[parts.length - 1]);
                    return date.isBefore(cutoff);
                } catch (Exception e) {
                    return false;
                }
            }
            return false;
        });
        
        log.debug("🧹 Cleanup: rateLimit={}, dailyUsage={}, monthlyUsage={}", 
                rateLimitStore.size(), dailyUsageStore.size(), monthlyUsageStore.size());
    }
    
    // Inner classes
    private static class UserRateLimit {
        long minuteWindowStart;
        long hourWindowStart;
        long lastAccess;
        AtomicInteger minuteCount = new AtomicInteger(0);
        AtomicInteger hourCount = new AtomicInteger(0);
        
        UserRateLimit(long now) {
            this.minuteWindowStart = now;
            this.hourWindowStart = now;
            this.lastAccess = now;
        }
    }
    
    private static class DailyUsage {
        AtomicInteger requestCount = new AtomicInteger(0);
        AtomicLong totalCostCents = new AtomicLong(0); // Stored as long (cents * 10000 for precision)
        
        public void addCost(double cost) {
            totalCostCents.addAndGet((long)(cost * 10000));
        }
        
        public double getTotalCost() {
            return totalCostCents.get() / 10000.0;
        }
    }
    
    private static class MonthlyUsage {
        AtomicLong totalCostCents = new AtomicLong(0); // Stored as long (cents * 10000 for precision)
        
        public void addCost(double cost) {
            totalCostCents.addAndGet((long)(cost * 10000));
        }
        
        public double getTotalCost() {
            return totalCostCents.get() / 10000.0;
        }
    }
    
    // Result classes
    public static class RateLimitResult {
        public final boolean allowed;
        public final String reason;
        
        public RateLimitResult(boolean allowed, String reason) {
            this.allowed = allowed;
            this.reason = reason;
        }
    }
    
    public static class UsageStats {
        public final int requestsPerMinute;
        public final int requestsPerHour;
        public final int requestsPerDay;
        public final double costToday;
        public final double costThisMonth;
        
        public UsageStats(int requestsPerMinute, int requestsPerHour, int requestsPerDay, 
                         double costToday, double costThisMonth) {
            this.requestsPerMinute = requestsPerMinute;
            this.requestsPerHour = requestsPerHour;
            this.requestsPerDay = requestsPerDay;
            this.costToday = costToday;
            this.costThisMonth = costThisMonth;
        }
    }
}

