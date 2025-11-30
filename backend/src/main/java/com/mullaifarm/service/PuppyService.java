package com.mullaifarm.service;

import com.mullaifarm.constants.ErrorMessages;
import com.mullaifarm.dto.PuppyInput;
import com.mullaifarm.entity.Puppy;
import com.mullaifarm.repository.PuppyRepository;
import com.mullaifarm.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import java.util.List;

/**
 * Service layer for complex puppy operations
 * Handles business logic, validation, and cascade operations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PuppyService {

    private final PuppyRepository puppyRepository;
    private final R2StorageService r2StorageService;
    private final SecurityUtil securityUtil;

    /**
     * Get all available puppies (Cached)
     */
    @Transactional(readOnly = true)
    @Cacheable(value = "puppies", unless = "#result == null || #result.isEmpty()")
    public List<Puppy> getAllAvailablePuppies() {
        log.info("📋 Fetching all available puppies from DB");
        // Use fetch-join query to eagerly load media collection and avoid lazy init errors
        return puppyRepository.findAvailablePuppiesWithMediaOrderByNewest();
    }

    /**
     * Find puppy by ID (Cached)
     */
    @Transactional(readOnly = true)
    @Cacheable(value = "puppy", key = "#id", unless = "#result == null")
    public Puppy findById(Long id) {
        // Use fetch-join query to eagerly load media collection and avoid lazy init errors
        return puppyRepository.findByIdWithMedia(id)
                .orElseThrow(() -> new RuntimeException(ErrorMessages.PUPPY_NOT_FOUND));
    }

    /**
     * Create a new puppy with validation
     */
    @Transactional
    @CacheEvict(value = "puppies", allEntries = true)
    public Puppy createPuppy(PuppyInput input) {
        // Validate age
        if (input.getAge() != null && input.getAge() > 12) {
            throw new RuntimeException(ErrorMessages.PUPPY_AGE_INVALID);
        }

        // Check for duplicate name
        if (puppyRepository.findByName(input.getName()).isPresent()) {
            throw new RuntimeException(ErrorMessages.PUPPY_DUPLICATE_NAME);
        }

        String currentUser = securityUtil.getCurrentUser() != null ? securityUtil.getCurrentUser().getEmail()
                : "SYSTEM";

        Puppy puppy = new Puppy();
        puppy.setName(input.getName());
        puppy.setBreed(input.getBreed());
        puppy.setAge(input.getAge());
        puppy.setPrice(input.getPrice());
        puppy.setDescription(input.getDescription());
        puppy.setImageUrl(input.getImageUrl());
        puppy.setVideoUrl(input.getVideoUrl());
        puppy.setBackgroundImageUrl(input.getBackgroundImageUrl());
        puppy.setAvailable(input.getAvailable() != null ? input.getAvailable() : true);
        puppy.setCreatedBy(currentUser);

        Puppy saved = puppyRepository.save(puppy);
        log.info("✅ Puppy created: {} (ID: {})", saved.getName(), saved.getId());
        return saved;
    }

    /**
     * Update an existing puppy with validation
     */
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "puppy", key = "#id"),
            @CacheEvict(value = "puppies", allEntries = true)
    })
    public Puppy updatePuppy(Long id, PuppyInput input) {
        // Validate age
        if (input.getAge() != null && input.getAge() > 12) {
            throw new RuntimeException(ErrorMessages.PUPPY_AGE_INVALID);
        }

        Puppy puppy = puppyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(ErrorMessages.PUPPY_NOT_FOUND));

        // Check for duplicate name (if name is being changed)
        if (input.getName() != null && !input.getName().equals(puppy.getName())) {
            if (puppyRepository.findByName(input.getName()).isPresent()) {
                throw new RuntimeException(ErrorMessages.PUPPY_DUPLICATE_NAME);
            }
        }

        String currentUser = securityUtil.getCurrentUser() != null ? securityUtil.getCurrentUser().getEmail()
                : "SYSTEM";

        // Update fields
        if (input.getName() != null)
            puppy.setName(input.getName());
        if (input.getBreed() != null)
            puppy.setBreed(input.getBreed());
        if (input.getAge() != null)
            puppy.setAge(input.getAge());
        if (input.getPrice() != null)
            puppy.setPrice(input.getPrice());
        if (input.getDescription() != null)
            puppy.setDescription(input.getDescription());
        if (input.getImageUrl() != null)
            puppy.setImageUrl(input.getImageUrl());
        if (input.getVideoUrl() != null)
            puppy.setVideoUrl(input.getVideoUrl());
        if (input.getBackgroundImageUrl() != null)
            puppy.setBackgroundImageUrl(input.getBackgroundImageUrl());
        if (input.getAvailable() != null)
            puppy.setAvailable(input.getAvailable());
        puppy.setUpdatedBy(currentUser);

        Puppy updated = puppyRepository.save(puppy);
        log.info("✅ Puppy updated: {} (ID: {})", updated.getName(), updated.getId());
        return updated;
    }

    /**
     * Delete a puppy with CASCADE cleanup of R2 files
     * This is the critical fix - ensures no orphaned files in R2 storage
     */
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "puppy", key = "#id"),
            @CacheEvict(value = "puppies", allEntries = true)
    })
    public boolean deletePuppy(Long id) {
        Puppy puppy = puppyRepository.findById(id).orElse(null);
        if (puppy == null) {
            log.warn("⚠️ Attempted to delete non-existent puppy: {}", id);
            return false;
        }

        log.info("🗑️ Deleting puppy: {} (ID: {}) with CASCADE cleanup", puppy.getName(), id);

        // Step 1: Delete files from R2 storage
        int deletedFiles = 0;
        int failedDeletes = 0;

        // Delete main image
        if (puppy.getImageUrl() != null && !puppy.getImageUrl().isEmpty()) {
            try {
                r2StorageService.deleteFile(puppy.getImageUrl());
                deletedFiles++;
                log.info("  ✅ Deleted image: {}", puppy.getImageUrl());
            } catch (Exception e) {
                failedDeletes++;
                log.warn("  ⚠️ Failed to delete image: {} - {}", puppy.getImageUrl(), e.getMessage());
            }
        }

        // Delete video
        if (puppy.getVideoUrl() != null && !puppy.getVideoUrl().isEmpty()) {
            try {
                r2StorageService.deleteFile(puppy.getVideoUrl());
                deletedFiles++;
                log.info("  ✅ Deleted video: {}", puppy.getVideoUrl());
            } catch (Exception e) {
                failedDeletes++;
                log.warn("  ⚠️ Failed to delete video: {} - {}", puppy.getVideoUrl(), e.getMessage());
            }
        }

        // Delete background image
        if (puppy.getBackgroundImageUrl() != null && !puppy.getBackgroundImageUrl().isEmpty()) {
            try {
                r2StorageService.deleteFile(puppy.getBackgroundImageUrl());
                deletedFiles++;
                log.info("  ✅ Deleted background image: {}", puppy.getBackgroundImageUrl());
            } catch (Exception e) {
                failedDeletes++;
                log.warn("  ⚠️ Failed to delete background: {} - {}", puppy.getBackgroundImageUrl(), e.getMessage());
            }
        }

        // Delete all media files
        if (puppy.getMedia() != null && !puppy.getMedia().isEmpty()) {
            for (var media : puppy.getMedia()) {
                try {
                    r2StorageService.deleteFile(media.getUrl());
                    deletedFiles++;
                    log.info("  ✅ Deleted media: {}", media.getUrl());
                } catch (Exception e) {
                    failedDeletes++;
                    log.warn("  ⚠️ Failed to delete media: {} - {}", media.getUrl(), e.getMessage());
                }
            }
        }

        // Step 2: Delete from database (cascades to PuppyMedia via orphanRemoval)
        puppyRepository.delete(puppy);

        log.info("✅ Puppy deletion complete: {} files deleted, {} failures, database records removed",
                deletedFiles, failedDeletes);

        return true;
    }
}
