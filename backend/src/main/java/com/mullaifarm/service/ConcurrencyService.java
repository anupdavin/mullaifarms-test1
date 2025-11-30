package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@Slf4j
public class ConcurrencyService {
    
    private static final int DEFAULT_MAX_CONCURRENT_USERS = 2;
    
    @Value("${app.concurrency.max-users:2}")
    private int maxConcurrentUsers;
    
    // Track active users by session/identifier
    private final Map<String, Long> activeUsers = new ConcurrentHashMap<>();
    private final AtomicInteger activeCount = new AtomicInteger(0);
    
    public ConcurrencyService() {
        // Use default if not configured
        this.maxConcurrentUsers = DEFAULT_MAX_CONCURRENT_USERS;
    }
    
    /**
     * Try to acquire a slot for a new user
     * @param userIdentifier Unique identifier for the user (IP, session, etc.)
     * @return true if slot acquired, false if max users reached
     */
    public boolean acquireSlot(String userIdentifier) {
        synchronized (this) {
            int current = activeCount.get();
            
            if (current >= maxConcurrentUsers) {
                log.warn("🚫 Max concurrent users ({}) reached. Rejecting user: {}", maxConcurrentUsers, userIdentifier);
                return false;
            }
            
            // Check if user already has a slot
            if (activeUsers.containsKey(userIdentifier)) {
                log.debug("✅ User {} already has active slot", userIdentifier);
                return true;
            }
            
            // Acquire new slot
            activeUsers.put(userIdentifier, System.currentTimeMillis());
            int newCount = activeCount.incrementAndGet();
            log.info("✅ User {} acquired slot. Active users: {}/{}", userIdentifier, newCount, maxConcurrentUsers);
            return true;
        }
    }
    
    /**
     * Release a slot when user disconnects
     * @param userIdentifier Unique identifier for the user
     */
    public void releaseSlot(String userIdentifier) {
        synchronized (this) {
            if (activeUsers.remove(userIdentifier) != null) {
                int newCount = activeCount.decrementAndGet();
                log.info("🔓 User {} released slot. Active users: {}/{}", userIdentifier, newCount, maxConcurrentUsers);
            }
        }
    }
    
    /**
     * Get current active user count
     */
    public int getActiveUserCount() {
        return activeCount.get();
    }
    
    /**
     * Get max concurrent users limit
     */
    public int getMaxConcurrentUsers() {
        return maxConcurrentUsers;
    }
    
    /**
     * Check if new users can be accepted
     */
    public boolean canAcceptNewUser() {
        return activeCount.get() < maxConcurrentUsers;
    }
    
    /**
     * Clean up stale entries (users inactive for more than 30 minutes)
     */
    public void cleanupStaleEntries() {
        long staleThreshold = System.currentTimeMillis() - (30 * 60 * 1000); // 30 minutes
        activeUsers.entrySet().removeIf(entry -> {
            if (entry.getValue() < staleThreshold) {
                log.info("🧹 Cleaning up stale entry: {}", entry.getKey());
                activeCount.decrementAndGet();
                return true;
            }
            return false;
        });
    }
}

