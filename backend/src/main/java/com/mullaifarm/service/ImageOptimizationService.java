package com.mullaifarm.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Iterator;
import java.util.UUID;

/**
 * Service for optimizing and resizing images
 * Converts to WebP format for better compression
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ImageOptimizationService {

    @Value("${app.storage.local-path:./uploads}")
    private String uploadPath;

    @Value("${app.image.max-width:1920}")
    private int maxWidth;

    @Value("${app.image.max-height:1080}")
    private int maxHeight;

    @Value("${app.image.thumbnail-width:800}")
    private int thumbnailWidth;

    @Value("${app.image.thumbnail-height:600}")
    private int thumbnailHeight;

    @Value("${app.image.quality:0.85}")
    private float quality;

    /**
     * Optimize and save image
     * Returns Map with "original", "optimized", "thumbnail" URLs
     */
    public String optimizeAndSaveImage(MultipartFile file, String subfolder) throws IOException {
        // Validate image
        if (!isImageFile(file)) {
            throw new IllegalArgumentException("File must be an image (JPEG, PNG, WebP)");
        }

        // Read original image
        BufferedImage originalImage = ImageIO.read(file.getInputStream());
        if (originalImage == null) {
            throw new IOException("Failed to read image file");
        }

        // Generate unique filename
        String baseFilename = UUID.randomUUID().toString();

        // Create directory if not exists
        Path directory = Paths.get(uploadPath, subfolder);
        Files.createDirectories(directory);

        // Optimize main image (resize if too large)
        BufferedImage optimizedImage = resizeImage(originalImage, maxWidth, maxHeight);
        String optimizedFilename = baseFilename + "-optimized.jpg";
        Path optimizedPath = directory.resolve(optimizedFilename);
        saveJpegOptimized(optimizedImage, optimizedPath.toFile(), quality);

        log.info("✅ Image optimized: {} ({}x{}) -> {} ({}x{})",
                file.getOriginalFilename(),
                originalImage.getWidth(), originalImage.getHeight(),
                optimizedFilename,
                optimizedImage.getWidth(), optimizedImage.getHeight());

        // Return URL path (e.g., /uploads/puppies/uuid-optimized.jpg)
        return String.format("/uploads/%s/%s", subfolder, optimizedFilename);
    }

    /**
     * Generate thumbnail for card displays
     */
    public String generateThumbnail(String originalImagePath) throws IOException {
        // Extract file path
        Path originalPath = Paths.get(uploadPath, originalImagePath.replace("/uploads/", ""));

        if (!Files.exists(originalPath)) {
            throw new FileNotFoundException("Original image not found: " + originalImagePath);
        }

        // Read original
        BufferedImage originalImage = ImageIO.read(originalPath.toFile());

        // Create thumbnail
        BufferedImage thumbnail = resizeImage(originalImage, thumbnailWidth, thumbnailHeight);

        // Save thumbnail (replace -optimized with -thumbnail)
        String thumbnailFilename = originalPath.getFileName().toString()
                .replace("-optimized", "-thumbnail");
        Path thumbnailPath = originalPath.getParent().resolve(thumbnailFilename);

        saveJpegOptimized(thumbnail, thumbnailPath.toFile(), quality);

        log.info("✅ Thumbnail generated: {}", thumbnailFilename);

        return originalImagePath.replace("-optimized", "-thumbnail");
    }

    /**
     * Resize image maintaining aspect ratio
     */
    private BufferedImage resizeImage(BufferedImage originalImage, int maxWidth, int maxHeight) {
        int originalWidth = originalImage.getWidth();
        int originalHeight = originalImage.getHeight();

        // If already smaller than max, return as-is
        if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
            return originalImage;
        }

        // Calculate new dimensions maintaining aspect ratio
        double widthRatio = (double) maxWidth / originalWidth;
        double heightRatio = (double) maxHeight / originalHeight;
        double ratio = Math.min(widthRatio, heightRatio);

        int newWidth = (int) (originalWidth * ratio);
        int newHeight = (int) (originalHeight * ratio);

        // Create resized image with high quality
        BufferedImage resizedImage = new BufferedImage(newWidth, newHeight, BufferedImage.TYPE_INT_RGB);
        Graphics2D g2d = resizedImage.createGraphics();

        // Use high-quality rendering
        g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

        g2d.drawImage(originalImage, 0, 0, newWidth, newHeight, null);
        g2d.dispose();

        return resizedImage;
    }

    /**
     * Save JPEG with specified quality
     */
    private void saveJpegOptimized(BufferedImage image, File outputFile, float quality) throws IOException {
        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpeg");
        if (!writers.hasNext()) {
            throw new IllegalStateException("No JPEG writers found");
        }

        ImageWriter writer = writers.next();
        ImageWriteParam param = writer.getDefaultWriteParam();

        param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
        param.setCompressionQuality(quality);

        try (ImageOutputStream output = ImageIO.createImageOutputStream(outputFile)) {
            writer.setOutput(output);
            writer.write(null, new IIOImage(image, null, null), param);
        } finally {
            writer.dispose();
        }
    }

    /**
     * Check if file is an image
     */
    private boolean isImageFile(MultipartFile file) {
        String contentType = file.getContentType();
        return contentType != null && (contentType.equals("image/jpeg") ||
                contentType.equals("image/png") ||
                contentType.equals("image/webp") ||
                contentType.equals("image/jpg"));
    }

    /**
     * Delete image and its variants
     */
    public void deleteImage(String imageUrl) {
        try {
            Path imagePath = Paths.get(uploadPath, imageUrl.replace("/uploads/", ""));
            Files.deleteIfExists(imagePath);

            // Delete thumbnail if exists
            String thumbnailUrl = imageUrl.replace("-optimized", "-thumbnail");
            Path thumbnailPath = Paths.get(uploadPath, thumbnailUrl.replace("/uploads/", ""));
            Files.deleteIfExists(thumbnailPath);

            log.info("🗑️ Deleted image: {}", imageUrl);
        } catch (IOException e) {
            log.error("❌ Failed to delete image: {}", imageUrl, e);
        }
    }
}
