package com.mullaifarm.util;

import com.mullaifarm.entity.User;
import com.mullaifarm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityUtil {
    
    private final UserRepository userRepository;
    
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || 
            "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        
        String email = authentication.getName();
        return userRepository.findByEmail(email).orElse(null);
    }
    
    public boolean isAdmin() {
        User user = getCurrentUser();
        return user != null && ("ADMIN".equals(user.getRole()) || "SUPERADMIN".equals(user.getRole()));
    }
    
    public boolean isSuperAdmin() {
        User user = getCurrentUser();
        return user != null && "SUPERADMIN".equals(user.getRole());
    }
    
    public void requireAdmin() {
        if (!isAdmin()) {
            throw new RuntimeException("Admin access required");
        }
    }
    
    public void requireSuperAdmin() {
        if (!isSuperAdmin()) {
            throw new RuntimeException("SuperAdmin access required");
        }
    }
    
    /**
     * Check if current user has admin access (ADMIN or SUPERADMIN)
     * @return true if user is authenticated and has ADMIN or SUPERADMIN role
     */
    public boolean checkAdminAccess() {
        return isAdmin();
    }
    
    /**
     * Check if current user has superadmin access
     * @return true if user is authenticated and has SUPERADMIN role
     */
    public boolean checkSuperAdminAccess() {
        return isSuperAdmin();
    }
    
    /**
     * Static method for admin role check (includes SUPERADMIN)
     */
    public static boolean hasAdminRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
            .anyMatch(authority -> 
                authority.getAuthority().equals("ROLE_ADMIN") ||
                authority.getAuthority().equals("ROLE_SUPERADMIN")
            );
    }
    
    /**
     * Static method for superadmin role check
     */
    public static boolean hasSuperAdminRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_SUPERADMIN"));
    }
}

