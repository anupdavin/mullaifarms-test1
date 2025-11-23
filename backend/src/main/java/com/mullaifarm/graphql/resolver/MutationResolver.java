package com.mullaifarm.graphql.resolver;

import com.mullaifarm.dto.AuthResponse;
import com.mullaifarm.dto.RegisterInput;
import com.mullaifarm.dto.LoginInput;
import com.mullaifarm.dto.PuppyInput;
import com.mullaifarm.dto.InquiryInput;
import com.mullaifarm.dto.ChatResponse;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.entity.Inquiry;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.service.AuthService;
import com.mullaifarm.service.ChatbotService;
import com.mullaifarm.service.InquiryService;
import com.mullaifarm.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class MutationResolver {

    private final AuthService authService;
    private final PuppyRepository puppyRepository;
    private final ChatbotService chatbotService;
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
    public Puppy createPuppy(@Argument PuppyInput input) {
        securityUtil.requireAdmin();
        log.info("➕ Creating new puppy: {}", input.getName());
        
        String currentUser = securityUtil.getCurrentUser() != null ? 
            securityUtil.getCurrentUser().getEmail() : "SYSTEM";
        
        Puppy puppy = new Puppy();
        puppy.setName(input.getName());
        puppy.setBreed(input.getBreed());
        puppy.setAge(input.getAge());
        puppy.setPrice(input.getPrice());
        puppy.setDescription(input.getDescription());
            puppy.setImageUrl(input.getImageUrl());
            puppy.setVideoUrl(input.getVideoUrl());
            puppy.setBackgroundImageUrl(input.getBackgroundImageUrl());
            puppy.setAvailable(input.getAvailable() != null ? input.getAvailable() : true);
        puppy.setCreatedBy(currentUser);
        return puppyRepository.save(puppy);
    }

    @MutationMapping
    public Puppy updatePuppy(@Argument String id, @Argument PuppyInput input) {
        securityUtil.requireAdmin();
        log.info("✏️ Updating puppy: {}", id);
        
        String currentUser = securityUtil.getCurrentUser() != null ? 
            securityUtil.getCurrentUser().getEmail() : "SYSTEM";
        
        Puppy puppy = puppyRepository.findById(Long.parseLong(id))
            .orElseThrow(() -> new RuntimeException("Puppy not found"));
        
        puppy.setName(input.getName());
        puppy.setBreed(input.getBreed());
        puppy.setAge(input.getAge());
        puppy.setPrice(input.getPrice());
        puppy.setDescription(input.getDescription());
            if (input.getImageUrl() != null) {
                puppy.setImageUrl(input.getImageUrl());
            }
            if (input.getVideoUrl() != null) {
                puppy.setVideoUrl(input.getVideoUrl());
            }
            if (input.getBackgroundImageUrl() != null) {
                puppy.setBackgroundImageUrl(input.getBackgroundImageUrl());
            }
            if (input.getAvailable() != null) {
                puppy.setAvailable(input.getAvailable());
            }
        puppy.setUpdatedBy(currentUser);
        
        return puppyRepository.save(puppy);
    }

    @MutationMapping
    public Boolean deletePuppy(@Argument String id) {
        securityUtil.requireAdmin();
        log.info("🗑️ Deleting puppy: {}", id);
        if (!puppyRepository.existsById(Long.parseLong(id))) {
            return false;
        }
        puppyRepository.deleteById(Long.parseLong(id));
        return true;
    }

    @MutationMapping
    public ChatResponse chat(@Argument String message) {
        log.info("💬 Chat request: {}", message);
        String response = chatbotService.chat(message);
        return new ChatResponse(response);
    }

    @MutationMapping
    public Inquiry createInquiry(@Argument InquiryInput input) {
        log.info("📧 Creating inquiry for puppy: {}", input.getPuppyId());
        return inquiryService.createInquiry(input);
    }
}

