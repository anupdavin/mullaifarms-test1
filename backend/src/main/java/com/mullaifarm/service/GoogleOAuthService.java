package com.mullaifarm.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
@Slf4j
public class GoogleOAuthService {
    
    private final GoogleIdTokenVerifier verifier;
    
    public GoogleOAuthService(@Value("${spring.security.oauth2.client.registration.google.client-id:}") String clientId) {
        if (clientId != null && !clientId.isEmpty() && !clientId.equals("YOUR_GOOGLE_CLIENT_ID")) {
            this.verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(clientId))
                    .build();
        } else {
            this.verifier = null;
            log.warn("⚠️ Google OAuth client ID not configured. Google login will be disabled.");
        }
    }
    
    /**
     * Verifies a Google ID token and returns the user information
     * @param idTokenString The Google ID token string from the frontend
     * @return GoogleIdToken.Payload containing user information, or null if verification fails
     */
    public GoogleIdToken.Payload verifyToken(String idTokenString) {
        if (verifier == null) {
            log.error("❌ Google OAuth not configured");
            throw new IllegalStateException("Google OAuth is not configured. Please set spring.security.oauth2.client.registration.google.client-id in application.properties");
        }
        
        try {
            GoogleIdToken idToken = verifier.verify(idTokenString);
            if (idToken != null) {
                GoogleIdToken.Payload payload = idToken.getPayload();
                log.info("✅ Google token verified for user: {}", payload.getEmail());
                return payload;
            } else {
                log.error("❌ Invalid Google ID token");
                throw new IllegalArgumentException("Invalid Google ID token");
            }
        } catch (Exception e) {
            log.error("❌ Error verifying Google token: {}", e.getMessage());
            throw new IllegalArgumentException("Failed to verify Google token: " + e.getMessage());
        }
    }
    
    /**
     * Checks if Google OAuth is enabled
     */
    public boolean isEnabled() {
        return verifier != null;
    }
}

