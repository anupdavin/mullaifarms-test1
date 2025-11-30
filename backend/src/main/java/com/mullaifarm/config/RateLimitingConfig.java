package com.mullaifarm.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Simple rate limiting configuration
 * Prevents abuse by limiting requests per IP address
 * 
 * Note: For production, consider using Redis-based rate limiting
 * or Spring Cloud Gateway with rate limiting filters
 */
@Configuration
@Slf4j
public class RateLimitingConfig implements WebMvcConfigurer {

    // Simple in-memory rate limiter (for production, use Redis)
    private static final ConcurrentHashMap<String, RateLimitInfo> rateLimitMap = new ConcurrentHashMap<>();
    private static final int MAX_REQUESTS_PER_MINUTE = 60;
    private static final long WINDOW_SIZE_MS = 60_000; // 1 minute

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RateLimitingInterceptor())
            .addPathPatterns("/graphql", "/api/**")
            .excludePathPatterns("/api/health");
    }

    static class RateLimitInfo {
        private final AtomicInteger requestCount = new AtomicInteger(0);
        private long windowStart = System.currentTimeMillis();

        public boolean allowRequest() {
            long now = System.currentTimeMillis();
            
            // Reset window if expired
            if (now - windowStart > WINDOW_SIZE_MS) {
                requestCount.set(0);
                windowStart = now;
            }
            
            // Check if limit exceeded
            int current = requestCount.incrementAndGet();
            if (current > MAX_REQUESTS_PER_MINUTE) {
                log.warn("Rate limit exceeded for IP");
                return false;
            }
            
            return true;
        }
    }

    static class RateLimitingInterceptor implements org.springframework.web.servlet.HandlerInterceptor {
        @Override
        public boolean preHandle(jakarta.servlet.http.HttpServletRequest request, 
                               jakarta.servlet.http.HttpServletResponse response, 
                               Object handler) throws Exception {
            String clientIp = getClientIp(request);
            RateLimitInfo rateLimitInfo = rateLimitMap.computeIfAbsent(
                clientIp, 
                k -> new RateLimitInfo()
            );
            
            if (!rateLimitInfo.allowRequest()) {
                response.setStatus(429); // Too Many Requests
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Rate limit exceeded. Please try again later.\"}");
                return false;
            }
            
            return true;
        }

        private String getClientIp(jakarta.servlet.http.HttpServletRequest request) {
            String xForwardedFor = request.getHeader("X-Forwarded-For");
            if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                return xForwardedFor.split(",")[0].trim();
            }
            String xRealIp = request.getHeader("X-Real-IP");
            if (xRealIp != null && !xRealIp.isEmpty()) {
                return xRealIp;
            }
            return request.getRemoteAddr();
        }
    }
}

