package com.mullaifarm.service;

import com.mullaifarm.dto.InquiryInput;
import com.mullaifarm.entity.Inquiry;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.repository.InquiryRepository;
import com.mullaifarm.repository.PuppyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
public class InquiryService {
    
    private final InquiryRepository inquiryRepository;
    private final PuppyRepository puppyRepository;
    private final EmailService emailService;
    
    @Value("${app.admin.whatsapp:1234567890}")
    private String adminWhatsApp;
    
    public Inquiry createInquiry(InquiryInput input) {
        Puppy puppy = puppyRepository.findById(Long.parseLong(input.getPuppyId()))
            .orElseThrow(() -> new RuntimeException("Puppy not found"));
        
        Inquiry inquiry = new Inquiry();
        inquiry.setPuppyId(Long.parseLong(input.getPuppyId()));
        inquiry.setName(input.getName());
        inquiry.setEmail(input.getEmail());
        inquiry.setPhone(input.getPhone());
        inquiry.setMessage(input.getMessage());
        inquiry.setStatus("PENDING");
        inquiry.setCreatedBy(input.getEmail()); // Track who created the inquiry
        
        inquiry = inquiryRepository.save(inquiry);
        
        log.info("📧 Inquiry created: {} for puppy {}", input.getEmail(), input.getPuppyId());
        
        // Generate WhatsApp URL
        String whatsappMessage = String.format(
            "Hello! I'm interested in %s (%s).\n\n" +
            "My Details:\n" +
            "Name: %s\n" +
            "Email: %s\n" +
            "Phone: %s\n\n" +
            "Message: %s\n\n" +
            "Puppy Details:\n" +
            "- Name: %s\n" +
            "- Breed: %s\n" +
            "- Age: %d months\n" +
            "- Price: $%.2f",
            puppy.getName(),
            puppy.getBreed(),
            input.getName(),
            input.getEmail(),
            input.getPhone() != null ? input.getPhone() : "Not provided",
            input.getMessage(),
            puppy.getName(),
            puppy.getBreed(),
            puppy.getAge(),
            puppy.getPrice()
        );
        
        String encodedMessage = URLEncoder.encode(whatsappMessage, StandardCharsets.UTF_8);
        String whatsappUrl = "https://wa.me/" + adminWhatsApp + "?text=" + encodedMessage;
        inquiry.setWhatsappUrl(whatsappUrl);
        
        // Save updated inquiry with WhatsApp URL
        inquiry = inquiryRepository.save(inquiry);
        
        // Send email notification
        String emailSubject = "New Puppy Inquiry from " + input.getName();
        String emailBody = String.format(
            "You have received a new inquiry:\n\n" +
            "Name: %s\n" +
            "Email: %s\n" +
            "Phone: %s\n" +
            "Message: %s\n\n" +
            "Puppy: %s (%s)",
            input.getName(),
            input.getEmail(),
            input.getPhone() != null ? input.getPhone() : "N/A",
            input.getMessage(),
            puppy.getName(),
            puppy.getBreed()
        );
        
        emailService.sendInquiryEmail("admin@mullaifarm.com", emailSubject, emailBody);
        
        return inquiry;
    }
}

