package com.mullaifarm.graphql.resolver;

import com.mullaifarm.dto.AuthResponse;
import com.mullaifarm.dto.ForgotPasswordInput;
import com.mullaifarm.dto.MessageResponse;
import com.mullaifarm.dto.RegisterInput;
import com.mullaifarm.dto.LoginInput;
import com.mullaifarm.dto.GoogleLoginInput;
import com.mullaifarm.dto.ResetPasswordInput;
import com.mullaifarm.dto.PuppyInput;
import com.mullaifarm.dto.InquiryInput;
import com.mullaifarm.dto.ChatResponse;
import com.mullaifarm.dto.ChatbotStatus;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.entity.Inquiry;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.service.AuthService;
import com.mullaifarm.service.ChatbotService;
import com.mullaifarm.service.ChatbotConfigService;
import com.mullaifarm.service.ChatbotRateLimitService;
import com.mullaifarm.service.ChatbotAbuseDetectionService;
import com.mullaifarm.service.ChatbotContextService;
import com.mullaifarm.service.InquiryService;
import com.mullaifarm.service.PuppyService;
import com.mullaifarm.util.SecurityUtil;
import com.mullaifarm.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

@Controller
@RequiredArgsConstructor
@Slf4j
public class MutationResolver {

    private final AuthService authService;
    private final PuppyRepository puppyRepository;
    private final PuppyService puppyService;
    private final ChatbotService chatbotService;
    private final ChatbotConfigService chatbotConfigService;
    private final ChatbotRateLimitService chatbotRateLimitService;
    private final ChatbotAbuseDetectionService chatbotAbuseDetectionService;
    private final ChatbotContextService chatbotContextService;
    private final InquiryService inquiryService;
    private final SecurityUtil securityUtil;

    @MutationMapping
    public AuthResponse register(@Argument RegisterInput input) {
        log.info("📝 Registering new user: {}", input.getEmail());
        return authService.register(input);
    }

    @MutationMapping
    public AuthResponse login(@Argument LoginInput input) {
        log.info("🔐 Login attempt for: {}", input.getEmail());
        return authService.login(input);
    }

    @MutationMapping
    public AuthResponse googleLogin(@Argument GoogleLoginInput input) {
        log.info("🔐 Google login attempt");
        return authService.googleLogin(input);
    }

    @MutationMapping
    @Transactional
    public Puppy createPuppy(@Argument PuppyInput input) {
        securityUtil.requireAdmin();
        log.info("➕ Creating new puppy: {}", input.getName());
        return puppyService.createPuppy(input);
    }

    @MutationMapping
    @Transactional
    public Puppy updatePuppy(@Argument String id, @Argument PuppyInput input) {
        securityUtil.requireAdmin();
        log.info("✏️ Updating puppy: {}", id);
        return puppyService.updatePuppy(Long.parseLong(id), input);
    }

    @MutationMapping
    @Transactional
    public Boolean deletePuppy(@Argument String id) {
        securityUtil.requireAdmin();
        log.info("🗑️ Deleting puppy with CASCADE cleanup: {}", id);
        return puppyService.deletePuppy(Long.parseLong(id));
    }

    @MutationMapping
    public ChatResponse chat(@Argument String message, 
                            jakarta.servlet.http.HttpServletRequest request) {
        // Check if chatbot is enabled
        if (!chatbotConfigService.isEnabled()) {
            throw new RuntimeException("Chatbot is currently disabled");
        }
        
        // Get user identifier
        User currentUser = securityUtil.getCurrentUser();
        boolean isAuthenticated = currentUser != null;
        String identifier = isAuthenticated ? currentUser.getId().toString() : getClientIp(request);
        
        log.info("💬 Chat request from {}: {}", isAuthenticated ? "user:" + identifier : "ip:" + identifier, 
                message.length() > 50 ? message.substring(0, 50) + "..." : message);
        
        // 1. Abuse detection
        ChatbotAbuseDetectionService.AbuseDetectionResult abuseCheck = 
                chatbotAbuseDetectionService.detectAbuse(identifier, message);
        if (!abuseCheck.allowed) {
            log.warn("🚫 Abuse detected for {}: {}", identifier, abuseCheck.reason);
            throw new RuntimeException(abuseCheck.reason);
        }
        
        // 2. Estimate tokens
        int estimatedInputTokens = chatbotService.estimateTokens(message);
        
        // 3. Rate limiting and cost checks
        ChatbotRateLimitService.RateLimitResult rateLimitCheck = 
                chatbotRateLimitService.checkAndTrack(identifier, isAuthenticated, estimatedInputTokens);
        if (!rateLimitCheck.allowed) {
            log.warn("🚫 Rate limit exceeded for {}: {}", identifier, rateLimitCheck.reason);
            throw new RuntimeException(rateLimitCheck.reason);
        }
        
        // 4. Get conversation context
        java.util.List<ChatbotContextService.MessageContext> context = 
                chatbotContextService.getContext(identifier, isAuthenticated);
        
        // 5. Get response from chatbot
        String response = chatbotService.chat(message, context);
        
        // 6. Record usage and update context
        int estimatedOutputTokens = chatbotService.estimateTokens(response);
        chatbotRateLimitService.recordUsage(identifier, isAuthenticated, estimatedInputTokens, estimatedOutputTokens);
        chatbotContextService.addMessage(identifier, isAuthenticated, "user", message);
        chatbotContextService.addMessage(identifier, isAuthenticated, "assistant", response);
        
        log.info("✅ Chat response generated for {}: {} tokens (in: {}, out: {})", 
                identifier, estimatedInputTokens + estimatedOutputTokens, 
                estimatedInputTokens, estimatedOutputTokens);
        
        return new ChatResponse(response);
    }
    
    /**
     * Get client IP address from request
     */
    private String getClientIp(jakarta.servlet.http.HttpServletRequest request) {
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

    @MutationMapping
    public ChatbotStatus toggleChatbot(@Argument Boolean enabled) {
        securityUtil.requireAdmin(); // Admin only
        log.info("🤖 Admin toggling chatbot to: {}", enabled);
        chatbotConfigService.setEnabled(enabled);
        return new ChatbotStatus(
                chatbotConfigService.isEnabled(),
                chatbotService.getMode(),
                chatbotService.getModel());
    }

    @MutationMapping
    public Inquiry createInquiry(@Argument InquiryInput input,
            jakarta.servlet.http.HttpServletRequest request) {
        log.info("📧 Creating inquiry for puppy: {}", input.getPuppyId());
        return inquiryService.createInquiry(input, request);
    }

    @MutationMapping
    public MessageResponse forgotPassword(@Argument ForgotPasswordInput input) {
        log.info("🔐 Forgot password request for: {}", input.getEmail());
        return authService.forgotPassword(input);
    }

    @MutationMapping
    public MessageResponse resetPassword(@Argument ResetPasswordInput input) {
        log.info("🔐 Password reset attempt");
        return authService.resetPassword(input);
    }
}
