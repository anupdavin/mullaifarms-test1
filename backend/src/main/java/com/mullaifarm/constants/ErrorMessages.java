package com.mullaifarm.constants;

/**
 * Centralized error messages and constants
 * Single source of truth for all user-facing and internal error messages
 */
public class ErrorMessages {

    // Authentication & Authorization
    public static final String AUTH_INVALID_CREDENTIALS = "Invalid email or password. Please try again.";
    public static final String AUTH_ACCESS_DENIED = "Access denied. Administrator privileges required.";
    public static final String AUTH_SUPERADMIN_REQUIRED = "Access denied. SuperAdmin privileges required.";
    public static final String AUTH_USER_EXISTS = "An account with this email already exists.";
    public static final String AUTH_WEAK_PASSWORD = "Password does not meet security requirements.";

    // Puppy Management
    public static final String PUPPY_NOT_FOUND = "Puppy not found. It may have been removed.";
    public static final String PUPPY_AGE_INVALID = "Puppies must be under 12 months old. Age provided exceeds limit.";
    public static final String PUPPY_DUPLICATE_NAME = "A puppy with this name already exists. Please choose a different name.";
    public static final String PUPPY_DELETE_FAILED = "Failed to delete puppy. Please try again.";

    // Inquiry Management
    public static final String INQUIRY_NOT_FOUND = "Inquiry not found.";
    public static final String INQUIRY_CREATE_FAILED = "Failed to create inquiry. Please try again.";

    // User Management
    public static final String USER_NOT_FOUND = "User not found.";
    public static final String USER_INVALID_EMAIL = "Invalid email format.";

    // Chatbot
    public static final String CHATBOT_DISABLED = "Chat service is currently unavailable. Please try again later.";
    public static final String CHATBOT_ERROR = "Unable to process your message. Please try again.";

    // Storage & File Upload
    public static final String STORAGE_NOT_CONFIGURED = "Storage service is not configured properly.";
    public static final String STORAGE_R2_NOT_CONFIGURED = "Cloud storage (R2) is not configured.";
    public static final String STORAGE_UPLOAD_FAILED = "File upload failed. Please try again.";
    public static final String STORAGE_DELETE_FAILED = "Failed to delete file from storage.";
    public static final String STORAGE_SIZE_EXCEEDED = "Storage size limit exceeded. Cannot upload file.";

    // Validation
    public static final String VALIDATION_REQUIRED_FIELD = "Required field is missing.";
    public static final String VALIDATION_INVALID_FORMAT = "Invalid format provided.";
    public static final String VALIDATION_OUT_OF_RANGE = "Value is out of acceptable range.";

    // System & Generic
    public static final String SYSTEM_ERROR = "An unexpected error occurred. Please try again later.";
    public static final String SYSTEM_MAINTENANCE = "System is under maintenance. Please try again later.";
    public static final String NETWORK_ERROR = "Network error. Please check your connection and try again.";

    // Success Messages
    public static final String SUCCESS_PUPPY_CREATED = "Puppy created successfully!";
    public static final String SUCCESS_PUPPY_UPDATED = "Puppy updated successfully!";
    public static final String SUCCESS_PUPPY_DELETED = "Puppy deleted successfully.";
    public static final String SUCCESS_USER_CREATED = "User account created successfully!";
    public static final String SUCCESS_INQUIRY_SENT = "Your inquiry has been sent successfully!";

    /**
     * Format an error message with dynamic content
     */
    public static String format(String template, Object... args) {
        return String.format(template, args);
    }
}
