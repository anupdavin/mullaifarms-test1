package com.mullaifarm.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

/**
 * Cache configuration for improved performance
 * Uses Caffeine cache as configured in application.properties
 * Caches frequently accessed data to reduce database load
 */
@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        // Define cache names - must match application.properties and @Cacheable annotations
        cacheManager.setCacheNames(java.util.Arrays.asList(
            "puppies",          // Cache puppy listings
            "puppy",            // Cache individual puppy by ID
            "testimonials",     // Cache testimonials/reviews
            "chatbot_status",   // Cache chatbot status
            "health"            // Cache health check
        ));
        
        // Configure Caffeine cache builder
        cacheManager.setCaffeine(Caffeine.newBuilder()
            .maximumSize(1000)                    // Max 1000 entries
            .expireAfterWrite(10, TimeUnit.MINUTES) // Expire after 10 minutes
            .recordStats());                      // Enable cache statistics
        
        return cacheManager;
    }
}

