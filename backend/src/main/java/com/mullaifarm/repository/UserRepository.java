package com.mullaifarm.repository;

import com.mullaifarm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    
    Optional<User> findByProviderAndProviderId(String provider, String providerId);
    
    Optional<User> findByPasswordResetToken(String token);
    
    long countByRole(String role);
    
    List<User> findByRole(String role);
}

