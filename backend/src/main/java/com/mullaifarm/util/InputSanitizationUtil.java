package com.mullaifarm.util;

import lombok.extern.slf4j.Slf4j;

import java.util.regex.Pattern;

/**
 * Utility class for sanitizing user inputs to prevent XSS and injection attacks
 */
@Slf4j
public class InputSanitizationUtil {

    // Patterns for validation
    private static final Pattern HTML_TAG_PATTERN = Pattern.compile("<[^>]*>");
    private static final Pattern SCRIPT_PATTERN = Pattern.compile("<script[^>]*>.*?</script>",
            Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}$");

    // Indian phone number patterns
    private static final Pattern INDIAN_MOBILE_PATTERN = Pattern.compile("^(?:\\+91|0)?[6-9]\\d{9}$");

    /**
     * Remove HTML tags from input string
     */
    public static String removeHtmlTags(String input) {
        if (input == null || input.isEmpty()) {
            return input;
        }

        // First remove script tags completely
        String cleaned = SCRIPT_PATTERN.matcher(input).replaceAll("");

        // Then remove all HTML tags
        cleaned = HTML_TAG_PATTERN.matcher(cleaned).replaceAll("");

        return cleaned.trim();
    }

    /**
     * Sanitize inquiry message - remove dangerous content but preserve newlines
     */
    public static String sanitizeMessage(String message) {
        if (message == null || message.isEmpty()) {
            return message;
        }

        String sanitized = removeHtmlTags(message);

        // Remove common XSS patterns
        sanitized = sanitized.replaceAll("(?i)javascript:", "")
                .replaceAll("(?i)on\\w+\\s*=", "")
                .replaceAll("(?i)eval\\(", "");

        // Limit length to prevent abuse
        if (sanitized.length() > 2000) {
            sanitized = sanitized.substring(0, 2000);
            log.warn("⚠️ Message truncated to 2000 characters");
        }

        return sanitized.trim();
    }

    /**
     * Validate and sanitize email address
     */
    public static boolean isValidEmail(String email) {
        if (email == null || email.isEmpty()) {
            return false;
        }

        // Check pattern
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return false;
        }

        // Check for suspicious patterns
        String lower = email.toLowerCase();
        if (lower.contains("..") || lower.startsWith(".") || lower.endsWith(".")) {
            return false;
        }

        return true;
    }

    /**
     * Validate and format Indian phone number
     * Accepts: +919876543210, 09876543210, 9876543210
     * Returns: +919876543210 (standardized format)
     */
    public static String validateAndFormatIndianPhone(String phone) {
        if (phone == null || phone.isEmpty()) {
            return null;
        }

        // Remove spaces, dashes, parentheses
        String cleaned = phone.replaceAll("[\\s\\-()]+", "");

        // Check if it matches Indian mobile pattern
        if (!INDIAN_MOBILE_PATTERN.matcher(cleaned).matches()) {
            log.warn("⚠️ Invalid Indian phone number format: {}", phone);
            return null;
        }

        // Standardize to +91 format
        if (cleaned.startsWith("+91")) {
            return cleaned;
        } else if (cleaned.startsWith("0")) {
            return "+91" + cleaned.substring(1);
        } else {
            return "+91" + cleaned;
        }
    }

    /**
     * Generate WhatsApp link for Indian phone number
     */
    public static String generateWhatsAppLink(String phone, String message) {
        String formattedPhone = validateAndFormatIndianPhone(phone);
        if (formattedPhone == null) {
            return null;
        }

        // Remove + for WhatsApp API
        String whatsappPhone = formattedPhone.replace("+", "");

        // URL encode message
        String encodedMessage = "";
        if (message != null && !message.isEmpty()) {
            encodedMessage = "?text=" + java.net.URLEncoder.encode(message, java.nio.charset.StandardCharsets.UTF_8);
        }

        return String.format("https://wa.me/%s%s", whatsappPhone, encodedMessage);
    }

    /**
     * Sanitize general text input (names, etc.)
     */
    public static String sanitizeTextInput(String input) {
        if (input == null || input.isEmpty()) {
            return input;
        }

        // Remove HTML tags
        String sanitized = removeHtmlTags(input);

        // Limit length
        if (sanitized.length() > 100) {
            sanitized = sanitized.substring(0, 100);
        }

        return sanitized.trim();
    }

    /**
     * Validate price input (prevent negative, ensure reasonable range)
     */
    public static boolean isValidPrice(Double price) {
        if (price == null) {
            return false;
        }

        // Price should be positive and reasonable (max 10 lakhs INR)
        return price > 0 && price <= 1000000;
    }

    /**
     * Validate puppy age (1-24 months as per business rules)
     */
    public static boolean isValidPuppyAge(Integer age) {
        if (age == null) {
            return false;
        }

        return age >= 1 && age <= 24;
    }
}
