package com.mullaifarm.graphql.resolver;

import com.mullaifarm.dto.HealthResponse;
import com.mullaifarm.entity.Inquiry;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.entity.User;
import com.mullaifarm.repository.InquiryRepository;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.repository.UserRepository;
import com.mullaifarm.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;

import java.util.List;

@Controller
@RequiredArgsConstructor
@Slf4j
public class QueryResolver {

    private final PuppyRepository puppyRepository;
    private final UserRepository userRepository;
    private final InquiryRepository inquiryRepository;
    private final SecurityUtil securityUtil;

    @QueryMapping
    public HealthResponse health() {
        return new HealthResponse("UP", "MullaiFarm Backend is running!");
    }

    @QueryMapping
    public List<Puppy> puppies() {
        log.info("📋 Fetching all puppies");
        return puppyRepository.findAll();
    }

    @QueryMapping
    public Puppy puppy(@Argument String id) {
        log.info("🔍 Fetching puppy with id: {}", id);
        return puppyRepository.findById(Long.parseLong(id))
            .orElseThrow(() -> new RuntimeException("Puppy not found"));
    }

    @QueryMapping
    public User me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || 
            "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        
        String email = authentication.getName();
        log.info("👤 Fetching current user: {}", email);
        return userRepository.findByEmail(email).orElse(null);
    }

    @QueryMapping
    public List<Inquiry> inquiries() {
        securityUtil.requireAdmin(); // Admin only
        log.info("📋 Fetching all inquiries");
        return inquiryRepository.findAll();
    }

    @QueryMapping
    public Inquiry inquiry(@Argument String id) {
        securityUtil.requireAdmin(); // Admin only
        log.info("🔍 Fetching inquiry with id: {}", id);
        return inquiryRepository.findById(Long.parseLong(id))
            .orElseThrow(() -> new RuntimeException("Inquiry not found"));
    }
}

