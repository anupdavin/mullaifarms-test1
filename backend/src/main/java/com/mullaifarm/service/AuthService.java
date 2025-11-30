package com.mullaifarm.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.mullaifarm.dto.AuthResponse;
import com.mullaifarm.dto.ForgotPasswordInput;
import com.mullaifarm.dto.GoogleLoginInput;
import com.mullaifarm.dto.LoginInput;
import com.mullaifarm.dto.MessageResponse;
import com.mullaifarm.dto.RegisterInput;
import com.mullaifarm.dto.ResetPasswordInput;
import com.mullaifarm.entity.User;
import com.mullaifarm.repository.UserRepository;
import com.mullaifarm.util.PasswordValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final GoogleOAuthService googleOAuthService;
    private final CloudflareTurnstileService turnstileService;
    private final EmailService emailService;
    
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Transactional
    public AuthResponse register(RegisterInput input) {
        // Verify Turnstile token for bot detection
        if (turnstileService.isEnabled()) {
            if (input.getTurnstileToken() == null || input.getTurnstileToken().isEmpty()) {
                log.error("❌ Turnstile token is missing for registration");
                throw new IllegalArgumentException("Bot verification required. Please complete the security check.");
            }
            if (!turnstileService.verifyToken(input.getTurnstileToken())) {
                log.error("❌ Turnstile verification failed for registration: {}", input.getEmail());
                throw new IllegalArgumentException("Bot verification failed. Please try again.");
            }
        }

        // Validate email format
        if (input.getEmail() == null || !isValidEmail(input.getEmail())) {
            throw new IllegalArgumentException("Invalid email format");
        }

        // Validate password strength
        PasswordValidator.ValidationResult passwordValidation = PasswordValidator.validate(input.getPassword());
        if (!passwordValidation.isValid()) {
            throw new IllegalArgumentException("Password validation failed: " + passwordValidation.getMessage());
        }

        // Check if user already exists
        if (userRepository.findByEmail(input.getEmail()).isPresent()) {
            throw new IllegalArgumentException("User with this email already exists");
        }

        // Create new user
        User user = new User();
        user.setEmail(input.getEmail().toLowerCase().trim()); // Normalize email
        user.setPassword(passwordEncoder.encode(input.getPassword()));
        user.setName(input.getName() != null ? input.getName().trim() : "");
        user.setCreatedBy(input.getEmail());
        user = userRepository.save(user);

        log.info("✅ New user registered: {}", user.getEmail());

        String token = jwtTokenProvider.generateToken(user.getEmail());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(user);

        return response;
    }

    private boolean isValidEmail(String email) {
        if (email == null || email.isEmpty()) {
            return false;
        }
        // Simple email validation regex
        String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
        return email.matches(emailRegex);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginInput input) {
        log.info("🔐 Login attempt for email: {}", input.getEmail());

        // Verify Turnstile token for bot detection
        if (turnstileService.isEnabled()) {
            if (input.getTurnstileToken() == null || input.getTurnstileToken().isEmpty()) {
                log.error("❌ Turnstile token is missing for login");
                throw new IllegalArgumentException("Bot verification required. Please complete the security check.");
            }
            if (!turnstileService.verifyToken(input.getTurnstileToken())) {
                log.error("❌ Turnstile verification failed for login: {}", input.getEmail());
                throw new IllegalArgumentException("Bot verification failed. Please try again.");
            }
        }

        // Normalize email
        String normalizedEmail = input.getEmail() != null ? input.getEmail().toLowerCase().trim() : "";
        if (normalizedEmail.isEmpty() || !isValidEmail(normalizedEmail)) {
            log.error("❌ Invalid email format: {}", input.getEmail());
            throw new IllegalArgumentException("Invalid email format");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> {
                    log.error("❌ User not found: {}", normalizedEmail);
                    // Use generic message to prevent user enumeration
                    return new RuntimeException("Invalid credentials");
                });

        log.info("✅ User found: {}", user.getEmail());

        // Verify password
        if (!passwordEncoder.matches(input.getPassword(), user.getPassword())) {
            log.error("❌ Password mismatch for user: {}", normalizedEmail);
            // Use generic message to prevent user enumeration
            throw new RuntimeException("Invalid credentials");
        }

        log.info("✅ Password verified for user: {}", user.getEmail());

        String token = jwtTokenProvider.generateToken(user.getEmail());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(user);

        return response;
    }

    @Transactional
    public AuthResponse googleLogin(GoogleLoginInput input) {
        log.info("🔐 Google login attempt");

        if (input.getIdToken() == null || input.getIdToken().isEmpty()) {
            throw new IllegalArgumentException("Google ID token is required");
        }

        // Verify Google token
        GoogleIdToken.Payload payload = googleOAuthService.verifyToken(input.getIdToken());

        String email = (String) payload.get("email");
        String name = (String) payload.get("name");
        String providerId = payload.getSubject();

        if (email == null || email.isEmpty()) {
            throw new IllegalArgumentException("Email not found in Google token");
        }

        String normalizedEmail = email.toLowerCase().trim();

        // Check if user exists by email or provider+providerId
        Optional<User> existingUser = userRepository.findByEmail(normalizedEmail);
        Optional<User> oauthUser = userRepository.findByProviderAndProviderId("GOOGLE", providerId);

        User user;
        if (existingUser.isPresent()) {
            user = existingUser.get();
            // Update OAuth info if not set
            if (user.getProvider() == null) {
                user.setProvider("GOOGLE");
                user.setProviderId(providerId);
                log.info("✅ Updated existing user with Google OAuth info: {}", user.getEmail());
            }
        } else if (oauthUser.isPresent()) {
            user = oauthUser.get();
            log.info("✅ Found existing Google OAuth user: {}", user.getEmail());
        } else {
            // Create new user
            User newUser = new User();
            newUser.setEmail(normalizedEmail);
            newUser.setName(name != null ? name.trim() : "");
            newUser.setProvider("GOOGLE");
            newUser.setProviderId(providerId);
            newUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString())); // Dummy password to satisfy NOT
                                                                                    // NULL constraint
            newUser.setCreatedBy(normalizedEmail);
            user = userRepository.save(newUser);
            log.info("✅ New Google OAuth user created: {}", user.getEmail());
        }

        String token = jwtTokenProvider.generateToken(user.getEmail());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(user);

        return response;
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordInput input) {
        log.info("🔐 Forgot password request for email: {}", input.getEmail());

        // Verify Turnstile token for bot detection
        if (turnstileService.isEnabled()) {
            if (input.getTurnstileToken() == null || input.getTurnstileToken().isEmpty()) {
                log.error("❌ Turnstile token is missing for forgot password");
                throw new IllegalArgumentException("Bot verification required. Please complete the security check.");
            }
            if (!turnstileService.verifyToken(input.getTurnstileToken())) {
                log.error("❌ Turnstile verification failed for forgot password: {}", input.getEmail());
                throw new IllegalArgumentException("Bot verification failed. Please try again.");
            }
        }

        // Normalize email
        String normalizedEmail = input.getEmail() != null ? input.getEmail().toLowerCase().trim() : "";
        if (normalizedEmail.isEmpty() || !isValidEmail(normalizedEmail)) {
            log.error("❌ Invalid email format: {}", input.getEmail());
            throw new IllegalArgumentException("Invalid email format");
        }

        // Find user by email
        Optional<User> userOpt = userRepository.findByEmail(normalizedEmail);
        
        // Always return success message to prevent user enumeration
        // Even if user doesn't exist, we return the same message
        if (userOpt.isEmpty()) {
            log.warn("⚠️ Forgot password requested for non-existent email: {}", normalizedEmail);
            // Return success message anyway to prevent user enumeration
            return new MessageResponse("If an account with that email exists, a password reset link has been sent.", true);
        }

        User user = userOpt.get();
        
        // Check if user has a password (OAuth-only users can't reset password)
        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            log.warn("⚠️ Password reset requested for OAuth-only user: {}", normalizedEmail);
            // Return success message anyway to prevent user enumeration
            return new MessageResponse("If an account with that email exists, a password reset link has been sent.", true);
        }

        // Generate reset token
        String resetToken = UUID.randomUUID().toString();
        LocalDateTime expiryTime = LocalDateTime.now().plusHours(1); // Token expires in 1 hour

        // Save token to user
        user.setPasswordResetToken(resetToken);
        user.setPasswordResetTokenExpiry(expiryTime);
        userRepository.save(user);

        log.info("✅ Password reset token generated for user: {}", normalizedEmail);

        // Generate reset URL
        String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;

        // Send password reset email
        emailService.sendPasswordResetEmail(normalizedEmail, resetToken, resetUrl);

        log.info("✅ Password reset email sent to: {}", normalizedEmail);

        return new MessageResponse("If an account with that email exists, a password reset link has been sent.", true);
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordInput input) {
        log.info("🔐 Password reset attempt with token");

        // Verify Turnstile token for bot detection
        if (turnstileService.isEnabled()) {
            if (input.getTurnstileToken() == null || input.getTurnstileToken().isEmpty()) {
                log.error("❌ Turnstile token is missing for reset password");
                throw new IllegalArgumentException("Bot verification required. Please complete the security check.");
            }
            if (!turnstileService.verifyToken(input.getTurnstileToken())) {
                log.error("❌ Turnstile verification failed for reset password");
                throw new IllegalArgumentException("Bot verification failed. Please try again.");
            }
        }

        // Validate token
        if (input.getToken() == null || input.getToken().isEmpty()) {
            throw new IllegalArgumentException("Reset token is required");
        }

        // Find user by reset token
        Optional<User> userOpt = userRepository.findByPasswordResetToken(input.getToken());
        if (userOpt.isEmpty()) {
            log.error("❌ Invalid password reset token");
            throw new IllegalArgumentException("Invalid or expired reset token");
        }

        User user = userOpt.get();

        // Check if token has expired
        if (user.getPasswordResetTokenExpiry() == null || 
            user.getPasswordResetTokenExpiry().isBefore(LocalDateTime.now())) {
            log.error("❌ Expired password reset token for user: {}", user.getEmail());
            // Clear the expired token
            user.setPasswordResetToken(null);
            user.setPasswordResetTokenExpiry(null);
            userRepository.save(user);
            throw new IllegalArgumentException("Invalid or expired reset token");
        }

        // Validate new password strength
        PasswordValidator.ValidationResult passwordValidation = PasswordValidator.validate(input.getNewPassword());
        if (!passwordValidation.isValid()) {
            throw new IllegalArgumentException("Password validation failed: " + passwordValidation.getMessage());
        }

        // Update password
        user.setPassword(passwordEncoder.encode(input.getNewPassword()));
        // Clear reset token
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiry(null);
        userRepository.save(user);

        log.info("✅ Password reset successful for user: {}", user.getEmail());

        return new MessageResponse("Password has been reset successfully. You can now login with your new password.", true);
    }
}
