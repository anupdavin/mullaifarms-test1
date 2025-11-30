package com.mullaifarm.service;

import com.mullaifarm.dto.InquiryInput;
import com.mullaifarm.entity.Inquiry;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.repository.InquiryRepository;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.util.InputSanitizationUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class InquiryService {

        private final InquiryRepository inquiryRepository;
        private final PuppyRepository puppyRepository;
        private final EmailService emailService;
        private final AnalyticsService analyticsService;

        @Value("${app.admin.whatsapp:1234567890}")
        private String adminWhatsApp;

        public Inquiry createInquiry(InquiryInput input, HttpServletRequest request) {
                Puppy puppy = puppyRepository.findById(Long.parseLong(input.getPuppyId()))
                                .orElseThrow(() -> new RuntimeException("Puppy not found"));

                // Validate and sanitize inputs
                String name = InputSanitizationUtil.sanitizeTextInput(input.getName());
                String email = input.getEmail();
                if (!InputSanitizationUtil.isValidEmail(email)) {
                        throw new RuntimeException("Invalid email address");
                }

                String phone = input.getPhone();
                if (phone != null && !phone.isEmpty()) {
                        phone = InputSanitizationUtil.validateAndFormatIndianPhone(phone);
                        if (phone == null) {
                                throw new RuntimeException("Invalid Indian phone number format");
                        }
                }

                String message = InputSanitizationUtil.sanitizeMessage(input.getMessage());

                Inquiry inquiry = new Inquiry();
                inquiry.setPuppyId(Long.parseLong(input.getPuppyId()));
                inquiry.setName(name);
                inquiry.setEmail(email);
                inquiry.setPhone(phone);
                inquiry.setMessage(message);
                inquiry.setStatus("PENDING");
                inquiry.setCreatedBy(email);

                inquiry = inquiryRepository.save(inquiry);

                log.info("📧 Inquiry created: {} for puppy {}", email, input.getPuppyId());

                // Track analytics event
                analyticsService.trackEvent("INQUIRY", puppy.getId(), request);

                // Generate WhatsApp URL
                String whatsappMessage = String.format(
                                "Hello! I'm interested in %s (%s).\\n\\n" +
                                                "My Details:\\n" +
                                                "Name: %s\\n" +
                                                "Email: %s\\n" +
                                                "Phone: %s\\n\\n" +
                                                "Message: %s\\n\\n" +
                                                "Puppy Details:\\n" +
                                                "- Name: %s\\n" +
                                                "- Breed: %s\\n" +
                                                "- Age: %d months\\n" +
                                                "- Price: ₹%.0f",
                                puppy.getName(),
                                puppy.getBreed(),
                                name,
                                email,
                                phone != null ? phone : "Not provided",
                                message,
                                puppy.getName(),
                                puppy.getBreed(),
                                puppy.getAge(),
                                puppy.getPrice());

                String whatsappUrl = InputSanitizationUtil.generateWhatsAppLink(
                                adminWhatsApp.startsWith("+91") ? adminWhatsApp : "+91" + adminWhatsApp,
                                whatsappMessage);
                inquiry.setWhatsappUrl(whatsappUrl);

                // Save updated inquiry with WhatsApp URL
                inquiry = inquiryRepository.save(inquiry);

                // Send email notification
                String emailSubject = "New Puppy Inquiry from " + name;
                String emailBody = String.format(
                                "You have received a new inquiry:\\n\\n" +
                                                "Name: %s\\n" +
                                                "Email: %s\\n" +
                                                "Phone: %s\\n" +
                                                "Message: %s\\n\\n" +
                                                "Puppy: %s (%s)",
                                name,
                                email,
                                phone != null ? phone : "N/A",
                                message,
                                puppy.getName(),
                                puppy.getBreed());

                emailService.sendInquiryEmail("admin@mullaifarm.com", emailSubject, emailBody);

                return inquiry;
        }
}
