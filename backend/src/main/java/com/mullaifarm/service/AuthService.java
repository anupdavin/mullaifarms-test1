package com.mullaifarm.service;

import com.mullaifarm.dto.AuthResponse;
import com.mullaifarm.dto.LoginInput;
import com.mullaifarm.dto.RegisterInput;
import com.mullaifarm.entity.User;
import com.mullaifarm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    
    public AuthResponse register(RegisterInput input) {
        if (userRepository.findByEmail(input.getEmail()).isPresent()) {
            throw new RuntimeException("User already exists");
        }
        
        User user = new User();
        user.setEmail(input.getEmail());
        user.setPassword(passwordEncoder.encode(input.getPassword()));
        user.setName(input.getName());
        user.setCreatedBy(input.getEmail()); // Track who created
        user = userRepository.save(user);
        
        String token = jwtTokenProvider.generateToken(user.getEmail());
        
        AuthResponse response = new AuthResponse();
        response.setToken(token);
        // Return the User entity directly (GraphQL will use UserResolver)
        response.setUser(user);
        
        return response;
    }
    
    public AuthResponse login(LoginInput input) {
        log.info("🔐 Login attempt for email: {}", input.getEmail());
        User user = userRepository.findByEmail(input.getEmail())
            .orElseThrow(() -> {
                log.error("❌ User not found: {}", input.getEmail());
                return new RuntimeException("Invalid credentials");
            });
        
        log.info("✅ User found: {}", user.getEmail());
        log.info("🔍 Checking password...");
        
        if (!passwordEncoder.matches(input.getPassword(), user.getPassword())) {
            log.error("❌ Password mismatch for user: {}", input.getEmail());
            throw new RuntimeException("Invalid credentials");
        }
        
        log.info("✅ Password verified for user: {}", input.getEmail());
        
        String token = jwtTokenProvider.generateToken(user.getEmail());
        
        AuthResponse response = new AuthResponse();
        response.setToken(token);
        // Return the User entity directly (GraphQL will use UserResolver)
        response.setUser(user);
        
        return response;
    }
}

