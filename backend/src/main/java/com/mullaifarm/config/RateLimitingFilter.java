package com.mullaifarm.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Rate limiting filter using token bucket algorithm
 * Prevents abuse and DDoS attacks
 */
@Component
@Slf4j
public class RateLimitingFilter extends OncePerRequestFilter {

    // Rate limit configuration
    private static final int GENERAL_REQUESTS_PER_MINUTE = 100;
    private static final int LOGIN_ATTEMPTS_PER_HOUR = 10;
    private static final int INQUIRY_SUBMISSIONS_PER_HOUR = 5;

    // In-memory storage (for production, use Redis)
    private final Map<String, RateLimitBucket> generalLimits = new ConcurrentHashMap<>();
    private final Map<String, RateLimitBucket> loginLimits = new ConcurrentHashMap<>();
    private final Map<String, RateLimitBucket> inquiryLimits = new ConcurrentHashMap<>();

    // Cleanup old entries every 5 minutes
    private long lastCleanup = System.currentTimeMillis();
    private static final long CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String clientIp = getClientIp(request);
        String requestUri = request.getRequestURI();

        // Cleanup old entries periodically
        cleanupOldEntries();

        // Check different rate limits based on endpoint
        boolean allowed = true;
        String limitType = "general";

        if (requestUri.contains("/graphql")) {
            String requestBody = extractRequestBody(request);

            // Login mutation rate limit
            if (requestBody != null && requestBody.contains("login")) {
                allowed = checkRateLimit(loginLimits, clientIp, LOGIN_ATTEMPTS_PER_HOUR, 3600000); // 1 hour
                limitType = "login";
            }
            // Inquiry mutation rate limit
            else if (requestBody != null && requestBody.contains("createInquiry")) {
                allowed = checkRateLimit(inquiryLimits, clientIp, INQUIRY_SUBMISSIONS_PER_HOUR, 3600000); // 1 hour
                limitType = "inquiry";
            }
            // General GraphQL rate limit
            else {
                allowed = checkRateLimit(generalLimits, clientIp, GENERAL_REQUESTS_PER_MINUTE, 60000); // 1 minute
            }
        } else {
            // General API rate limit
            allowed = checkRateLimit(generalLimits, clientIp, GENERAL_REQUESTS_PER_MINUTE, 60000);
        }

        if (!allowed) {
            log.warn("🚫 Rate limit exceeded for IP: {} on {} endpoint", clientIp, limitType);
            response.setStatus(429); // Too Many Requests
            response.setContentType("application/json");
            response.getWriter().write(String.format(
                    "{\"error\":\"Rate limit exceeded\",\"message\":\"Too many requests. Please try again later.\",\"type\":\"%s\"}",
                    limitType));
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean checkRateLimit(Map<String, RateLimitBucket> store, String key, int maxRequests, long timeWindowMs) {
        long now = System.currentTimeMillis();

        RateLimitBucket bucket = store.computeIfAbsent(key, k -> new RateLimitBucket(now));

        // Reset if time window has passed
        if (now - bucket.windowStart > timeWindowMs) {
            bucket.windowStart = now;
            bucket.count.set(0);
        }

        // Check if limit exceeded
        if (bucket.count.get() >= maxRequests) {
            return false;
        }

        bucket.count.incrementAndGet();
        bucket.lastAccess = now;
        return true;
    }

    private String getClientIp(HttpServletRequest request) {
        // Check for proxy headers
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // Take first IP if multiple (proxy chain)
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip != null ? ip : "unknown";
    }

    private String extractRequestBody(HttpServletRequest request) {
        // For GraphQL queries, we need to peek at the request body
        // This is a simplified version - in production, use a request wrapper
        try {
            String queryParam = request.getParameter("query");
            if (queryParam != null) {
                return queryParam;
            }
        } catch (Exception e) {
            log.debug("Could not extract request body for rate limiting", e);
        }
        return null;
    }

    private void cleanupOldEntries() {
        long now = System.currentTimeMillis();
        if (now - lastCleanup < CLEANUP_INTERVAL) {
            return;
        }

        lastCleanup = now;
        long expirationTime = 2 * 3600000; // 2 hours

        generalLimits.entrySet().removeIf(entry -> now - entry.getValue().lastAccess > expirationTime);
        loginLimits.entrySet().removeIf(entry -> now - entry.getValue().lastAccess > expirationTime);
        inquiryLimits.entrySet().removeIf(entry -> now - entry.getValue().lastAccess > expirationTime);

        log.debug("🧹 Rate limit cleanup: general={}, login={}, inquiry={}",
                generalLimits.size(), loginLimits.size(), inquiryLimits.size());
    }

    private static class RateLimitBucket {
        long windowStart;
        long lastAccess;
        AtomicInteger count;

        RateLimitBucket(long now) {
            this.windowStart = now;
            this.lastAccess = now;
            this.count = new AtomicInteger(0);
        }
    }
}
