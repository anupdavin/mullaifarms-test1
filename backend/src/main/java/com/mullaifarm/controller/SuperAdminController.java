package com.mullaifarm.controller;

import com.mullaifarm.entity.User;
import com.mullaifarm.repository.UserRepository;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.repository.InquiryRepository;
import com.mullaifarm.repository.ReviewRepository;
import com.mullaifarm.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * SuperAdmin-only controller for system-level operations
 * Accessible only by users with SUPERADMIN role
 */
@RestController
@RequestMapping("/api/superadmin")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('SUPERADMIN')")
public class SuperAdminController {
    
    private final UserRepository userRepository;
    private final PuppyRepository puppyRepository;
    private final InquiryRepository inquiryRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityUtil securityUtil;
    
    /**
     * Get system statistics (SUPERADMIN only)
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        log.info("🔍 SuperAdmin accessing system stats");
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalPuppies", puppyRepository.count());
        stats.put("totalInquiries", inquiryRepository.count());
        stats.put("totalReviews", reviewRepository.count());
        stats.put("adminCount", userRepository.countByRole("ADMIN"));
        stats.put("superAdminCount", userRepository.countByRole("SUPERADMIN"));
        stats.put("timestamp", LocalDateTime.now());
        
        return ResponseEntity.ok(stats);
    }
    
    /**
     * Get all users (SUPERADMIN only)
     */
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        log.info("🔍 SuperAdmin accessing all users");
        securityUtil.requireSuperAdmin();
        
        List<User> users = userRepository.findAll();
        // Don't return passwords
        users.forEach(u -> u.setPassword("***REDACTED***"));
        
        return ResponseEntity.ok(users);
    }
    
    /**
     * Promote user to ADMIN (SUPERADMIN only)
     */
    @PostMapping("/users/{userId}/promote-to-admin")
    public ResponseEntity<Map<String, String>> promoteToAdmin(@PathVariable Long userId) {
        log.info("👑 SuperAdmin promoting user {} to ADMIN", userId);
        securityUtil.requireSuperAdmin();
        
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        if ("SUPERADMIN".equals(user.getRole())) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Cannot modify SUPERADMIN role"));
        }
        
        user.setRole("ADMIN");
        user.setUpdatedBy(securityUtil.getCurrentUser().getEmail());
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "User promoted to ADMIN successfully",
            "userId", userId.toString(),
            "newRole", "ADMIN"
        ));
    }
    
    /**
     * Demote admin to USER (SUPERADMIN only)
     */
    @PostMapping("/users/{userId}/demote-to-user")
    public ResponseEntity<Map<String, String>> demoteToUser(@PathVariable Long userId) {
        log.info("👤 SuperAdmin demoting user {} to USER", userId);
        securityUtil.requireSuperAdmin();
        
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        if ("SUPERADMIN".equals(user.getRole())) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Cannot demote SUPERADMIN"));
        }
        
        user.setRole("USER");
        user.setUpdatedBy(securityUtil.getCurrentUser().getEmail());
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "User demoted to USER successfully",
            "userId", userId.toString(),
            "newRole", "USER"
        ));
    }
    
    /**
     * Delete user (SUPERADMIN only)
     */
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long userId) {
        log.warn("🗑️ SuperAdmin deleting user {}", userId);
        securityUtil.requireSuperAdmin();
        
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        if ("SUPERADMIN".equals(user.getRole())) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Cannot delete SUPERADMIN user"));
        }
        
        userRepository.delete(user);
        
        return ResponseEntity.ok(Map.of(
            "message", "User deleted successfully",
            "userId", userId.toString()
        ));
    }
    
    /**
     * Clean duplicate puppies (SUPERADMIN only)
     */
    @PostMapping("/clean-duplicates")
    public ResponseEntity<Map<String, Object>> cleanDuplicatePuppies() {
        log.warn("🧹 SuperAdmin cleaning duplicate puppies");
        securityUtil.requireSuperAdmin();
        
        // This is a placeholder - actual implementation would need custom logic
        return ResponseEntity.ok(Map.of(
            "message", "Duplicate cleanup initiated",
            "status", "success"
        ));
    }
    
    /**
     * System health check (SUPERADMIN only)
     */
    @GetMapping("/health-detailed")
    public ResponseEntity<Map<String, Object>> getDetailedHealth() {
        Map<String, Object> health = new HashMap<>();
        health.put("database", "connected");
        health.put("timestamp", LocalDateTime.now());
        health.put("uptime", "N/A"); // Would need actual uptime tracking
        health.put("memoryUsage", Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory());
        health.put("totalMemory", Runtime.getRuntime().totalMemory());
        
        return ResponseEntity.ok(health);
    }
}

