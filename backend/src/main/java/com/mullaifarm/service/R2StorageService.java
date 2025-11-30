package com.mullaifarm.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;
import java.net.URI;
import java.util.UUID;

@Service
@Slf4j
public class R2StorageService {

    @Value("${cloudflare.r2.account-id:}")
    private String accountId;

    @Value("${cloudflare.r2.access-key-id:}")
    private String accessKeyId;

    @Value("${cloudflare.r2.secret-access-key:}")
    private String secretAccessKey;

    @Value("${cloudflare.r2.bucket-name:mullaifarmsdogvideosbucket1}")
    private String bucketName;

    @Value("${cloudflare.r2.endpoint:}")
    private String endpoint;

    @Value("${cloudflare.r2.public-url:}")
    private String publicUrl;

    @Value("${cloudflare.r2.max-bucket-size-mb:100}")
    private long maxBucketSizeMB;

    private S3Client s3Client;

    private S3Client getS3Client() {
        if (s3Client == null && isConfigured()) {
            try {
                String r2Endpoint = endpoint != null && !endpoint.isEmpty()
                        ? endpoint
                        : "https://" + accountId + ".r2.cloudflarestorage.com";

                s3Client = S3Client.builder()
                        .region(Region.of("auto")) // R2 uses "auto" region
                        .endpointOverride(URI.create(r2Endpoint))
                        .credentialsProvider(StaticCredentialsProvider.create(
                                AwsBasicCredentials.create(accessKeyId, secretAccessKey)))
                        .build();
                log.info("✅ R2 S3Client initialized for bucket: {}", bucketName);
            } catch (Exception e) {
                log.error("❌ Failed to initialize R2 S3Client: {}", e.getMessage());
            }
        }
        return s3Client;
    }

    public boolean isConfigured() {
        return accountId != null && !accountId.isEmpty() &&
                accessKeyId != null && !accessKeyId.isEmpty() &&
                secretAccessKey != null && !secretAccessKey.isEmpty();
    }

    /**
     * Get total bucket size in bytes
     */
    public long getBucketSize() {
        if (!isConfigured()) {
            return 0;
        }

        try {
            S3Client client = getS3Client();
            if (client == null) {
                return 0;
            }

            var listResponse = client.listObjectsV2(builder -> builder.bucket(bucketName).build());
            long totalSize = listResponse.contents().stream()
                    .mapToLong(s3Object -> s3Object.size())
                    .sum();

            log.debug("📊 Current bucket size: {} bytes ({} MB)", totalSize, totalSize / (1024 * 1024));
            return totalSize;
        } catch (Exception e) {
            log.error("❌ Failed to get bucket size: {}", e.getMessage());
            return 0;
        }
    }

    /**
     * Check if adding a file would exceed the bucket size limit
     */
    public void checkBucketSizeLimit(long fileSize) throws IOException {
        long currentSize = getBucketSize();
        long maxSizeBytes = maxBucketSizeMB * 1024 * 1024;
        long newTotalSize = currentSize + fileSize;

        if (newTotalSize > maxSizeBytes) {
            long currentSizeMB = currentSize / (1024 * 1024);
            long fileSizeMB = fileSize / (1024 * 1024);
            String message = String.format(
                    "⚠️ Bucket size limit exceeded! Current: %d MB, File: %d MB, Limit: %d MB",
                    currentSizeMB, fileSizeMB, maxBucketSizeMB);
            log.error(message);
            throw new IOException(message);
        }
    }

    public String uploadFile(MultipartFile file, String folder) throws IOException {
        if (!isConfigured()) {
            throw new IllegalStateException("R2 is not configured. Please set Cloudflare R2 credentials.");
        }

        S3Client client = getS3Client();
        if (client == null) {
            throw new IllegalStateException("Failed to initialize R2 client");
        }

        // Check bucket size limit before uploading
        checkBucketSizeLimit(file.getSize());

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
        String filename = UUID.randomUUID().toString() + extension;
        String key = folder != null && !folder.isEmpty() ? folder + "/" + filename : filename;

        try {
            // Determine content type
            String contentType = file.getContentType();
            if (contentType == null) {
                if (extension.equalsIgnoreCase(".mp4")) {
                    contentType = "video/mp4";
                } else if (extension.equalsIgnoreCase(".mov")) {
                    contentType = "video/quicktime";
                } else if (extension.equalsIgnoreCase(".avi")) {
                    contentType = "video/x-msvideo";
                } else if (extension.equalsIgnoreCase(".webm")) {
                    contentType = "video/webm";
                } else if (extension.equalsIgnoreCase(".jpg") || extension.equalsIgnoreCase(".jpeg")) {
                    contentType = "image/jpeg";
                } else if (extension.equalsIgnoreCase(".png")) {
                    contentType = "image/png";
                } else {
                    contentType = "application/octet-stream";
                }
            }

            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(contentType)
                    .build();

            RequestBody requestBody = RequestBody.fromInputStream(
                    file.getInputStream(),
                    file.getSize());

            client.putObject(putObjectRequest, requestBody);

            // Return public URL
            String fileUrl;
            if (publicUrl != null && !publicUrl.isEmpty()) {
                // Use custom public URL (e.g., from Cloudflare CDN)
                fileUrl = publicUrl.endsWith("/")
                        ? publicUrl + key
                        : publicUrl + "/" + key;
            } else {
                // Use R2 public URL format
                String r2Endpoint = endpoint != null && !endpoint.isEmpty()
                        ? endpoint
                        : "https://" + accountId + ".r2.cloudflarestorage.com";
                fileUrl = r2Endpoint + "/" + bucketName + "/" + key;
            }

            log.info("✅ File uploaded to R2: {} -> {}", key, fileUrl);
            return fileUrl;

        } catch (S3Exception e) {
            log.error("❌ R2 upload error: {}", e.getMessage());
            throw new IOException("Failed to upload file to R2: " + e.getMessage(), e);
        }
    }

    public void deleteFile(String fileUrl) {
        if (!isConfigured() || fileUrl == null || fileUrl.isEmpty()) {
            return;
        }

        try {
            S3Client client = getS3Client();
            if (client == null) {
                return;
            }

            // Extract key from URL
            String key = extractKeyFromUrl(fileUrl);
            if (key == null) {
                return;
            }

            client.deleteObject(builder -> builder
                    .bucket(bucketName)
                    .key(key)
                    .build());

            log.info("✅ File deleted from R2: {}", key);
        } catch (Exception e) {
            log.error("❌ Failed to delete file from R2: {}", e.getMessage());
        }
    }

    private String extractKeyFromUrl(String url) {
        try {
            // Normalize URL and extract the object key from common patterns

            // 1) If the URL contains the bucket name, everything after "<bucketName>/"
            //    is the key:  https://account.r2.cloudflarestorage.com/<bucket>/<key>
            if (url.contains(bucketName)) {
                int startIndex = url.indexOf(bucketName) + bucketName.length() + 1;
                if (startIndex < url.length()) {
                    return url.substring(startIndex);
                }
            }

            // 2) For custom public URLs (e.g. CDN domain) where the bucket name is NOT
            //    present, use the full path (without leading "/") as the key, so we
            //    preserve folder prefixes like "videos/".
            //    Example: https://cdn.example.com/videos/uuid.mp4  ->  videos/uuid.mp4
            java.net.URI uri = java.net.URI.create(url);
            String path = uri.getPath(); // e.g. "/videos/uuid.mp4"
            if (path != null && !path.isEmpty()) {
                // Strip leading "/" if present
                if (path.startsWith("/")) {
                    path = path.substring(1);
                }
                if (!path.isEmpty()) {
                    return path;
                }
            }

            return null;
        } catch (Exception e) {
            log.error("Failed to extract key from URL: {}", url);
            return null;
        }
    }
}
