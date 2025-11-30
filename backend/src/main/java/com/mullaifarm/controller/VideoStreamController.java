package com.mullaifarm.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpRange;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/uploads")
@Slf4j
@CrossOrigin(origins = "*")
public class VideoStreamController {

    private static final String UPLOAD_DIR = "./uploads";

    @GetMapping("/**")
    public ResponseEntity<Resource> streamVideo(
            @RequestHeader(value = "Range", required = false) String rangeHeader,
            jakarta.servlet.http.HttpServletRequest request) {

        try {
            // Get the requested file path
            String requestPath = request.getRequestURI().substring("/uploads/".length());
            Path filePath = Paths.get(UPLOAD_DIR, requestPath).normalize();
            File file = filePath.toFile();

            if (!file.exists() || !file.isFile()) {
                log.error("❌ File not found: {}", filePath);
                return ResponseEntity.notFound().build();
            }

            // Determine content type
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                // Fallback to extension-based detection
                String filename = file.getName().toLowerCase();
                if (filename.endsWith(".mp4")) {
                    contentType = "video/mp4";
                } else if (filename.endsWith(".webm")) {
                    contentType = "video/webm";
                } else if (filename.endsWith(".mov")) {
                    contentType = "video/quicktime";
                } else if (filename.endsWith(".avi")) {
                    contentType = "video/x-msvideo";
                } else if (filename.endsWith(".jpeg") || filename.endsWith(".jpg")) {
                    contentType = "image/jpeg";
                } else if (filename.endsWith(".png")) {
                    contentType = "image/png";
                } else {
                    contentType = "application/octet-stream";
                }
            }

            long fileSize = file.length();
            Resource resource = new FileSystemResource(file);

            // Handle range requests for video streaming
            if (rangeHeader != null && contentType.startsWith("video/")) {
                try {
                    List<HttpRange> ranges = HttpRange.parseRanges(rangeHeader);
                    if (!ranges.isEmpty()) {
                        HttpRange range = ranges.get(0);
                        long start = range.getRangeStart(fileSize);
                        long end = range.getRangeEnd(fileSize);
                        long contentLength = end - start + 1;

                        log.debug("📹 Streaming video range: {}-{}/{} for file: {}", start, end, fileSize,
                                file.getName());

                        HttpHeaders headers = new HttpHeaders();
                        headers.setContentType(MediaType.parseMediaType(contentType));
                        headers.add(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + end + "/" + fileSize);
                        headers.setContentLength(contentLength);
                        headers.add(HttpHeaders.ACCEPT_RANGES, "bytes");
                        headers.add(HttpHeaders.CACHE_CONTROL, "public, max-age=3600");

                        return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                                .headers(headers)
                                .body(resource);
                    }
                } catch (Exception e) {
                    log.error("❌ Error parsing range header: {}", e.getMessage());
                }
            }

            // Return full file for non-range requests or images
            log.debug("📁 Serving full file: {} ({})", file.getName(), contentType);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(contentType));
            headers.setContentLength(fileSize);
            headers.add(HttpHeaders.ACCEPT_RANGES, "bytes");
            headers.add(HttpHeaders.CACHE_CONTROL, "public, max-age=3600");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(resource);

        } catch (Exception e) {
            log.error("❌ Error serving file: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
