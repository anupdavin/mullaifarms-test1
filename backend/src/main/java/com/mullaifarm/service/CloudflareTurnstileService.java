package com.mullaifarm.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class CloudflareTurnstileService {
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String secretKey;
    private final String siteKey;
    private static final String VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
    
    public CloudflareTurnstileService(
            @Value("${cloudflare.turnstile.secret-key:}") String secretKey,
            @Value("${cloudflare.turnstile.site-key:}") String siteKey) {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
        this.secretKey = secretKey;
        this.siteKey = siteKey;
        
        if (secretKey == null || secretKey.isEmpty() || secretKey.equals("YOUR_TURNSTILE_SECRET_KEY")) {
            log.warn("⚠️ Cloudflare Turnstile secret key not configured. Bot detection will be disabled.");
        }
        if (siteKey == null || siteKey.isEmpty() || siteKey.equals("YOUR_TURNSTILE_SITE_KEY")) {
            log.warn("⚠️ Cloudflare Turnstile site key not configured. Bot detection will be disabled.");
        }
    }
    
    /**
     * Verifies a Turnstile token with Cloudflare
     * @param token The Turnstile token from the frontend
     * @param remoteIp Optional remote IP address for additional verification
     * @return true if token is valid, false otherwise
     */
    public boolean verifyToken(String token, String remoteIp) {
        if (secretKey == null || secretKey.isEmpty() || secretKey.equals("YOUR_TURNSTILE_SECRET_KEY")) {
            log.warn("⚠️ Turnstile verification skipped: secret key not configured");
            return true; // Allow request if Turnstile is not configured (for development)
        }
        
        if (token == null || token.isEmpty()) {
            log.error("❌ Turnstile token is missing");
            return false;
        }
        
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            
            Map<String, String> params = new HashMap<>();
            params.put("secret", secretKey);
            params.put("response", token);
            if (remoteIp != null && !remoteIp.isEmpty()) {
                params.put("remoteip", remoteIp);
            }
            
            StringBuilder body = new StringBuilder();
            params.forEach((key, value) -> {
                if (body.length() > 0) {
                    body.append("&");
                }
                body.append(key).append("=").append(value);
            });
            
            HttpEntity<String> request = new HttpEntity<>(body.toString(), headers);
            ResponseEntity<String> response = restTemplate.postForEntity(VERIFY_URL, request, String.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                JsonNode jsonResponse = objectMapper.readTree(response.getBody());
                boolean success = jsonResponse.get("success").asBoolean();
                
                if (success) {
                    log.info("✅ Turnstile token verified successfully");
                    return true;
                } else {
                    log.error("❌ Turnstile verification failed: {}", jsonResponse.toString());
                    return false;
                }
            } else {
                log.error("❌ Turnstile verification request failed with status: {}", response.getStatusCode());
                return false;
            }
        } catch (Exception e) {
            log.error("❌ Error verifying Turnstile token: {}", e.getMessage(), e);
            return false;
        }
    }
    
    /**
     * Verifies a Turnstile token without remote IP
     */
    public boolean verifyToken(String token) {
        return verifyToken(token, null);
    }
    
    /**
     * Checks if Turnstile is enabled
     */
    public boolean isEnabled() {
        return secretKey != null && !secretKey.isEmpty() && !secretKey.equals("YOUR_TURNSTILE_SECRET_KEY");
    }
    
    /**
     * Gets the site key for frontend use
     */
    public String getSiteKey() {
        return siteKey;
    }
}

