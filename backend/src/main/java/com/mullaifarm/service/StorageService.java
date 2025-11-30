package com.mullaifarm.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
@RequiredArgsConstructor
@Slf4j
public class StorageService {
    
    private final ImageService imageService;
    
    @Autowired(required = false)
    private R2StorageService r2StorageService;
    
    @Value("${app.storage.mode:local}")
    private String storageMode;

    @Value("${app.storage.use-r2-for-videos:false}")
    private boolean useR2ForVideos;
    
    /**
     * Upload file (image or video) to appropriate storage
     */
    public String uploadFile(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }
        
        // Check if this is a video and R2 is configured for videos
        boolean isVideo = file.getContentType() != null && file.getContentType().startsWith("video/");
        boolean shouldUseR2 = isVideo 
                && useR2ForVideos 
                && r2StorageService != null 
                && r2StorageService.isConfigured();
        
        if (shouldUseR2) {
            log.info("🎥 Uploading video to R2 storage");
            return r2StorageService.uploadFile(file, "videos");
        } else {
            // Use local storage for images or when R2 is not configured
            if (isVideo && !useR2ForVideos) {
                log.info("🎥 R2 disabled via config (app.storage.use-r2-for-videos=false). Using local storage for video.");
            } else if (isVideo && (r2StorageService == null || !r2StorageService.isConfigured())) {
                log.info("🎥 R2 not available or not configured. Using local storage for video.");
            } else {
                log.info("💾 Uploading image to local storage");
            }
            return imageService.uploadImage(file);
        }
    }
    
    /**
     * Delete file from storage
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isEmpty()) {
            return;
        }
        
        // Local storage
        imageService.deleteImage(fileUrl);
    }
    
    /**
     * Check if R2 is available
     */
    public boolean isR2Available() {
        return r2StorageService != null && r2StorageService.isConfigured();
    }
}
