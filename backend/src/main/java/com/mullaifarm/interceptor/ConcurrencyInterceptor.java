package com.mullaifarm.interceptor;

import com.mullaifarm.service.ConcurrencyService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
@RequiredArgsConstructor
@Slf4j
public class ConcurrencyInterceptor implements HandlerInterceptor {
    
    private final ConcurrencyService concurrencyService;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Skip for health checks and static resources
        String path = request.getRequestURI();
        if (path.startsWith("/api/health") || 
            path.startsWith("/graphiql") || 
            path.startsWith("/uploads/") ||
            path.equals("/favicon.ico")) {
            return true;
        }
        
        // Generate user identifier (IP + User-Agent hash)
        String userIdentifier = generateUserIdentifier(request);
        
        // Try to acquire slot
        if (!concurrencyService.acquireSlot(userIdentifier)) {
            response.setStatus(HttpStatus.SERVICE_UNAVAILABLE.value());
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            
            String errorMessage = String.format(
                "{\"error\":\"Service temporarily unavailable\",\"message\":\"Maximum concurrent users (%d) reached. Please try again later.\",\"code\":503}",
                concurrencyService.getMaxConcurrentUsers()
            );
            
            response.getWriter().write(errorMessage);
            log.warn("🚫 Request rejected - Max users reached. Path: {}", path);
            return false;
        }
        
        // Store identifier in request for cleanup
        request.setAttribute("userIdentifier", userIdentifier);
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // Keep slot active for session duration
        // Slots are cleaned up by ConcurrencyService cleanup task
        // This allows users to make multiple requests without losing their slot
    }
    
    private String generateUserIdentifier(HttpServletRequest request) {
        String ip = getClientIpAddress(request);
        String userAgent = request.getHeader("User-Agent");
        if (userAgent == null) {
            userAgent = "unknown";
        }
        // Create a simple hash-based identifier
        return String.format("%s_%d", ip, (ip + userAgent).hashCode());
    }
    
    private String getClientIpAddress(HttpServletRequest request) {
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

