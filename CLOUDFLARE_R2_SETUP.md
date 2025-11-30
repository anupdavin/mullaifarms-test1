# Cloudflare R2 Setup Guide

## Why R2 for Videos?

- ✅ **No egress fees** - Unlike AWS S3, R2 doesn't charge for data transfer
- ✅ **S3-compatible API** - Easy integration
- ✅ **Large file support** - Handles videos up to 500MB
- ✅ **Fast CDN delivery** - Works seamlessly with Cloudflare CDN
- ✅ **Cost-effective** - Pay only for storage, not bandwidth

## Setup Steps

### 1. Create R2 Bucket

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **R2** in the sidebar
3. Click **Create bucket**
4. Name it: `mullaifarm-media` (or your preferred name)
5. Click **Create bucket**

### 2. Create API Token

1. In R2 dashboard, click **Manage R2 API Tokens**
2. Click **Create API token**
3. Set permissions:
   - **Object Read & Write**
   - **Admin Read & Write** (for bucket management)
4. Copy the credentials:
   - **Account ID**
   - **Access Key ID**
   - **Secret Access Key**

### 3. Configure Backend

Edit `backend/src/main/resources/application.properties`:

```properties
# Cloudflare R2 Configuration
cloudflare.r2.account-id=YOUR_ACCOUNT_ID
cloudflare.r2.access-key-id=YOUR_ACCESS_KEY_ID
cloudflare.r2.secret-access-key=YOUR_SECRET_ACCESS_KEY
cloudflare.r2.bucket-name=mullaifarm-media

# Optional: Custom public URL (if using Cloudflare CDN)
# cloudflare.r2.public-url=https://media.mullaifarms.com
```

### 4. Enable R2 for Videos

The system is already configured to use R2 for videos by default:

```properties
app.storage.use-r2-for-videos=true
```

### 5. (Optional) Set Up Public Access

To make videos publicly accessible:

1. In R2 bucket settings, enable **Public Access**
2. Or set up a custom domain via Cloudflare CDN
3. Update `cloudflare.r2.public-url` in `application.properties`

## Configuration Options

### Storage Modes

- **`local`** - Store images locally, videos in R2 (default)
- **`r2`** - Store everything in R2
- **`hybrid`** - Automatically choose based on file type

### File Size Limits

- **Videos**: 500MB (configurable)
- **Images**: 10MB (configurable)

## Testing

1. Restart the backend server
2. Try uploading a video through the admin panel
3. Check logs for: `✅ File uploaded to R2: videos/...`
4. Verify the video URL is accessible

## Troubleshooting

### "R2 is not configured"
- Check that all R2 credentials are set in `application.properties`
- Verify credentials are correct
- Restart the backend server

### "Failed to upload file to R2"
- Check bucket name matches
- Verify API token has correct permissions
- Check account ID is correct

### Videos not loading
- Ensure R2 bucket has public access enabled
- Or configure custom domain/CDN
- Check CORS settings if needed

## Cost Estimation

- **Storage**: ~$0.015 per GB/month
- **Operations**: First 1M operations free, then $4.50 per million
- **Egress**: FREE (unlike S3!)

Example: 100GB of videos = ~$1.50/month

