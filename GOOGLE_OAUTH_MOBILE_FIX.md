# Google OAuth Mobile Browser Fix

## Problem
When accessing Google login from a mobile browser, you may see an error: **"register javascript"** or **"Origin mismatch"**.

This happens because the JavaScript origin (the URL from which you're accessing the site) is not registered in Google Cloud Console.

## Solution

### Step 1: Find Your Current Origin

The origin is the **protocol + domain + port** (if not default). Examples:
- `https://mullaifarms.com`
- `https://www.mullaifarms.com`
- `http://localhost:5173`
- `http://192.168.1.100:3000` (if accessing via IP)

**To find your current origin:**
1. Open your site in a mobile browser
2. Check the URL in the address bar
3. The origin is everything before the first `/` (excluding the path)

### Step 2: Register the Origin in Google Cloud Console

1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your OAuth 2.0 Client ID (the one you're using for MullaiFarm)
3. Under **"Authorized JavaScript origins"**, click **"+ ADD URI"**
4. Add your origin (e.g., `https://mullaifarms.com`)
5. **Important**: 
   - Do NOT include the path (e.g., `/login`)
   - Do NOT include a trailing slash
   - Include the protocol (`http://` or `https://`)
   - If using `www`, add both with and without `www`
6. Click **"SAVE"**

### Step 3: Common Origins to Add

For production, make sure you add ALL of these:
- `https://mullaifarms.com`
- `https://www.mullaifarms.com`
- `http://mullaifarms.com` (if you also use HTTP)
- `http://www.mullaifarms.com` (if you also use HTTP)

For development:
- `http://localhost:3000`
- `http://localhost:5173`
- `http://localhost:3001`

### Step 4: Wait and Test

1. Wait 2-5 minutes for Google's changes to propagate
2. Clear your browser cache (or use incognito/private mode)
3. Try Google login again from your mobile browser

## Quick Check

The updated LoginPage will now show you the current origin if there's an error. Look for a message like:
> "Current origin: https://mullaifarms.com. Please add this origin to 'Authorized JavaScript origins' in Google Cloud Console."

## Still Not Working?

1. **Double-check the origin**: Make sure it matches exactly (case-sensitive for the domain part)
2. **Check for typos**: Common mistakes:
   - Including `www` when it shouldn't be there (or vice versa)
   - Using `http://` instead of `https://` (or vice versa)
   - Including a trailing slash
   - Including a path like `/login`
3. **Wait longer**: Sometimes it takes up to 10 minutes for changes to propagate
4. **Check browser console**: Open developer tools and check for any JavaScript errors
5. **Try a different browser**: Test in Chrome, Safari, Firefox to rule out browser-specific issues

## Need Help?

If you're still having issues:
1. Check the browser console for specific error messages
2. Verify your Google Client ID is correct in both:
   - `backend/src/main/resources/application.properties`
   - `frontend/.env` (as `VITE_GOOGLE_CLIENT_ID`)
3. Make sure you're using the same Client ID in both places

