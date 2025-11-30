# Cloudflare Turnstile Bot Detection Setup Guide

This guide will help you set up Cloudflare Turnstile bot detection for MullaiFarm.

## What is Cloudflare Turnstile?

Cloudflare Turnstile is a privacy-first alternative to CAPTCHA that provides bot detection without requiring user interaction. It's invisible to legitimate users and only challenges suspicious traffic.

## Prerequisites

- A Cloudflare account (free tier works)
- Access to Cloudflare Dashboard

## Step 1: Create Turnstile Site in Cloudflare Dashboard

1. **Go to Cloudflare Dashboard**:
   - Visit [https://dash.cloudflare.com/](https://dash.cloudflare.com/)
   - Sign in with your Cloudflare account

2. **Navigate to Turnstile**:
   - In the left sidebar, click on **Turnstile** (under "Security")
   - If you don't see it, make sure you're on a plan that includes Turnstile (free tier includes it)

3. **Add a Site**:
   - Click **Add Site** or **Create**
   - **Site Name**: `MullaiFarm`
   - **Domain**: Enter your domain (e.g., `mullaifarms.com`) or leave blank for development
   - **Widget Mode**: Choose one of:
     - **Managed**: Automatically shows challenge when needed (recommended)
     - **Non-Interactive**: Always invisible, no user interaction
     - **Invisible**: Completely invisible, best UX
   - Click **Create**

4. **Get Your Keys**:
   - After creating, you'll see:
     - **Site Key** (public): Used in frontend
     - **Secret Key** (private): Used in backend
   - Copy both keys

## Step 2: Configure Backend

1. Open `backend/src/main/resources/application.properties`
2. Find the Cloudflare Turnstile Configuration section (around line 99)
3. Update with your credentials:
   ```properties
   cloudflare.turnstile.site-key=YOUR_SITE_KEY_HERE
   cloudflare.turnstile.secret-key=YOUR_SECRET_KEY_HERE
   cloudflare.turnstile.enabled=true
   ```
   Replace the placeholders with your actual keys.

## Step 3: Configure Frontend

1. Open `frontend/.env` (create it if it doesn't exist)
2. Add your Site Key:
   ```
   VITE_TURNSTILE_SITE_KEY=YOUR_SITE_KEY_HERE
   ```
   (Note: Frontend only needs the Site Key, not the Secret Key)

## Step 4: Restart Applications

1. **Restart the backend**:
   ```bash
   cd backend
   # Stop current process (Ctrl+C) then:
   mvn spring-boot:run
   ```

2. **Restart the frontend**:
   ```bash
   cd frontend
   # Stop current process (Ctrl+C) then:
   npm run dev
   ```

## Step 5: Test Turnstile

1. Navigate to the login page
2. You should see a Turnstile widget (or it will be invisible depending on your widget mode)
3. Try logging in - the widget should verify automatically
4. Check browser console for any errors

## How It Works

1. **Frontend**: Turnstile widget loads and generates a token
2. **User submits form**: Token is included in the login/register request
3. **Backend**: Verifies token with Cloudflare's API
4. **Result**: Request is allowed or rejected based on verification

## Widget Modes

### Managed Mode (Recommended)
- Automatically shows challenge when Cloudflare detects suspicious activity
- Invisible for legitimate users
- Best balance of security and UX

### Non-Interactive Mode
- Always invisible
- No user interaction required
- Good for high-trust scenarios

### Invisible Mode
- Completely invisible
- Best user experience
- May require fallback for some browsers

## Troubleshooting

### Turnstile Widget Not Showing

- Check that `VITE_TURNSTILE_SITE_KEY` is set in `frontend/.env`
- Restart the frontend dev server after adding the environment variable
- Check browser console for errors
- Verify the Site Key is correct

### "Bot verification required" Error

- Ensure Turnstile widget has completed verification
- Check that the token is being sent in the request
- Verify backend has the correct Secret Key
- Check backend logs for verification errors

### "Turnstile verification failed" Error

- Verify Secret Key in `application.properties` matches Cloudflare Dashboard
- Check that the Site Key and Secret Key are from the same Turnstile site
- Ensure your domain is added to the Turnstile site configuration
- Check network connectivity to Cloudflare's API

### Widget Not Working in Development / Error 110200

**Error 110200** means "Invalid site key" or **domain mismatch**. This happens when:
- Your site key is registered for `mullaifarms.com` but you're testing on `localhost`
- The site key doesn't match the domain you're using

**Solutions:**

1. **Use Test Keys for Localhost (Recommended for Development)**:
   - Create `frontend/.env` file with:
     ```
     VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA
     ```
   - Update `backend/src/main/resources/application.properties`:
     ```
     cloudflare.turnstile.secret-key=1x0000000000000000000000000000000AA
     ```
   - ⚠️ **Never use test keys in production!**

2. **Add localhost to Cloudflare Dashboard**:
   - Go to Cloudflare Dashboard > Turnstile > Your Site
   - Edit the site configuration
   - Add `localhost` and `127.0.0.1` to the allowed domains
   - Keep your production keys for both frontend and backend

## Test Keys (Development Only)

Cloudflare provides test keys for development:

- **Site Key**: `1x00000000000000000000AA`
- **Secret Key**: `1x0000000000000000000000000000000AA`

These always pass verification and are useful for testing without a real Cloudflare account.

⚠️ **Never use test keys in production!**

## Security Notes

1. **Never commit keys to version control**
   - `.env` files are already in `.gitignore`
   - Use environment variables in production
   - Consider using secrets management for production

2. **Production Setup**
   - Use different Turnstile sites for development and production
   - Add your production domain to the Turnstile site configuration
   - Monitor Turnstile analytics in Cloudflare Dashboard

3. **Token Verification**
   - Tokens expire after 5 minutes
   - Tokens are single-use
   - Backend verifies tokens server-side for security

## Current Implementation

Turnstile is currently implemented on:
- ✅ Login page (`LoginPage.tsx`)
- ⚠️ Registration (if you have a registration form, add Turnstile widget there)

To add Turnstile to registration forms:
1. Import `TurnstileWidget` component
2. Add state for `turnstileToken`
3. Include widget in form
4. Pass token in registration mutation

## Additional Resources

- [Cloudflare Turnstile Documentation](https://developers.cloudflare.com/turnstile/)
- [Turnstile Widget Options](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/)
- [Server-side Verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

