package com.mullaifarm.util;

import java.util.regex.Pattern;

/**
 * Password strength validator
 * Ensures passwords meet security requirements
 */
public class PasswordValidator {
    
    private static final int MIN_LENGTH = 8;
    private static final int MAX_LENGTH = 128;
    
    // At least one lowercase letter
    private static final Pattern HAS_LOWERCASE = Pattern.compile(".*[a-z].*");
    // At least one uppercase letter
    private static final Pattern HAS_UPPERCASE = Pattern.compile(".*[A-Z].*");
    // At least one digit
    private static final Pattern HAS_DIGIT = Pattern.compile(".*\\d.*");
    // At least one special character
    private static final Pattern HAS_SPECIAL = Pattern.compile(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*");
    
    /**
     * Validates password strength
     * @param password The password to validate
     * @return Validation result with message
     */
    public static ValidationResult validate(String password) {
        if (password == null || password.isEmpty()) {
            return ValidationResult.failure("Password cannot be empty");
        }
        
        if (password.length() < MIN_LENGTH) {
            return ValidationResult.failure(
                String.format("Password must be at least %d characters long", MIN_LENGTH)
            );
        }
        
        if (password.length() > MAX_LENGTH) {
            return ValidationResult.failure(
                String.format("Password must be no more than %d characters long", MAX_LENGTH)
            );
        }
        
        StringBuilder issues = new StringBuilder();
        
        if (!HAS_LOWERCASE.matcher(password).matches()) {
            issues.append("Password must contain at least one lowercase letter. ");
        }
        
        if (!HAS_UPPERCASE.matcher(password).matches()) {
            issues.append("Password must contain at least one uppercase letter. ");
        }
        
        if (!HAS_DIGIT.matcher(password).matches()) {
            issues.append("Password must contain at least one digit. ");
        }
        
        if (!HAS_SPECIAL.matcher(password).matches()) {
            issues.append("Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;':\",./<>?). ");
        }
        
        if (issues.length() > 0) {
            return ValidationResult.failure(issues.toString().trim());
        }
        
        return ValidationResult.success();
    }
    
    /**
     * Simple validation (less strict) for backward compatibility
     * Only checks minimum length
     */
    public static boolean isValidSimple(String password) {
        return password != null && password.length() >= MIN_LENGTH;
    }
    
    public static class ValidationResult {
        private final boolean valid;
        private final String message;
        
        private ValidationResult(boolean valid, String message) {
            this.valid = valid;
            this.message = message;
        }
        
        public static ValidationResult success() {
            return new ValidationResult(true, "Password is valid");
        }
        
        public static ValidationResult failure(String message) {
            return new ValidationResult(false, message);
        }
        
        public boolean isValid() {
            return valid;
        }
        
        public String getMessage() {
            return message;
        }
    }
}

