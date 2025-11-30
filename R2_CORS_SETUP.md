# R2 CORS Configuration Guide

## Problem
Videos uploaded to R2 cannot play in the browser due to missing CORS headers. The browser shows error:
```
DEMUXER_ERROR_COULD_NOT_OPEN: FFmpegDemuxer: open context failed
```

## Root Cause
Cloudflare R2 bucket `mullaifarmsdogvideosbucket1` does not have CORS configured, so browsers block video playback from `https://mullaifarms.com` and `http://localhost:3000`.

## Solution: Configure CORS in Cloudflare Dashboard

### Step 1: Navigate to R2 Bucket Settings
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Click **R2** in the left sidebar
3. Click on bucket **mullaifarmsdogvideosbucket1**
4. Click **Settings** tab

### Step 2: Add CORS Policy
1. Scroll to **CORS Policy** section
2. Click **Add CORS policy** or **Edit**
3. Add the following configuration:

```json
[
  {
    "AllowedOrigins": [
      "https://mullaifarms.com",
      "http://localhost:3000",
      "http://localhost:5173"
    ],
    "AllowedMethods": [
      "GET",
      "HEAD"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag",
      "Content-Length",
      "Content-Type"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

### Step 3: Save and Verify
1. Click **Save**
2. Wait 1-2 minutes for changes to propagate
3. Test video playback on Bella's page

## Verification Command
After configuring CORS, run this to verify:
```powershell
curl.exe -I -H "Origin: https://mullaifarms.com" https://pub-875f4c4d53f24826b2dcae1c8bc0066c.r2.dev/videos/c0aa3a13-6a57-4c95-9fb8-a7e3e7c3e414.mp4
```

You should see:
```
Access-Control-Allow-Origin: https://mullaifarms.com
```

## Alternative: Use Custom Domain with Cloudflare Workers
If CORS configuration doesn't work, you can proxy R2 through a Cloudflare Worker that adds CORS headers automatically.
