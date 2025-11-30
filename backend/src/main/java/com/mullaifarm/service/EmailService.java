package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${app.email.mode:console}")
    private String emailMode;
    
    @Value("${app.email.enabled:false}")
    private Boolean emailEnabled;
    
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }
    
    public void sendInquiryEmail(String to, String subject, String body) {
        if ("console".equals(emailMode) || !emailEnabled) {
            log.info("📧 EMAIL (Console Mode):");
            log.info("To: {}", to);
            log.info("Subject: {}", subject);
            log.info("Body: {}", body);
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("✅ Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("❌ Error sending email: {}", e.getMessage(), e);
            // Fallback to console mode
            log.info("📧 EMAIL (Fallback Console Mode):");
            log.info("To: {}", to);
            log.info("Subject: {}", subject);
            log.info("Body: {}", body);
        }
    }
    
    public void sendPasswordResetEmail(String to, String resetToken, String resetUrl) {
        String subject = "Password Reset Request - MullaiFarm";
        String body = String.format(
            "Hello,\n\n" +
            "You have requested to reset your password for your MullaiFarm account.\n\n" +
            "Please click on the following link to reset your password:\n" +
            "%s\n\n" +
            "This link will expire in 1 hour.\n\n" +
            "If you did not request this password reset, please ignore this email.\n\n" +
            "Best regards,\n" +
            "MullaiFarm Team",
            resetUrl
        );
        
        sendInquiryEmail(to, subject, body);
    }
}

