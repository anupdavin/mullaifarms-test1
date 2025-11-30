package com.mullaifarm.controller;

import com.mullaifarm.service.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class FileUploadController {
    
    private final StorageService storageService;
    
    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            // Validate file size (max 100MB for videos, 10MB for images)
            boolean isVideo = file.getContentType() != null && file.getContentType().startsWith("video/");
            long maxSize = isVideo ? 100 * 1024 * 1024L : 10 * 1024 * 1024L; // 100MB for videos, 10MB for images
            
            if (file.getSize() > maxSize) {
                Map<String, String> error = new HashMap<>();
                error.put("error", String.format("File size exceeds maximum allowed size (%dMB)", maxSize / (1024 * 1024)));
                return ResponseEntity.badRequest().body(error);
            }
            
            String fileUrl = storageService.uploadFile(file);
            Map<String, String> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("message", "File uploaded successfully");
            // Check if R2 was used (videos with R2 configured)
            boolean usedR2 = isVideo && storageService.isR2Available();
            response.put("storage", usedR2 ? "r2" : "local");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("❌ Error uploading file: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}

