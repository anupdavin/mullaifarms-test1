# Fix for Cloudflare Turnstile Error 110200 on Localhost

## Problem
You're getting error **110200** from Cloudflare Turnstile when testing on `localhost`. This happens because:
- Your Turnstile site key is registered for `mullaifarms.com`
- You're testing on `localhost`, which is a different domain
- Cloudflare Turnstile validates the domain and rejects mismatches

## Quick Fix (Recommended for Development)

### Step 1: Create Frontend `.env` File

Create a file `frontend/.env` with the following content:

```env
# API Configuration
VITE_API_URL=http://localhost:8080/graphql

# Cloudflare Turnstile - Use test keys for localhost
# These test keys always pass verification and work on any domain
VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

### Step 2: Update Backend Configuration (Optional)

If you want the backend to also use test keys for localhost, edit `backend/src/main/resources/application.properties`:

**Option A: Comment out production keys and use test keys**
```properties
# For localhost development:
cloudflare.turnstile.site-key=1x00000000000000000000AA
cloudflare.turnstile.secret-key=1x0000000000000000000000000000000AA

# For production (commented out):
# cloudflare.turnstile.site-key=0x4AAAAAACDnJZY01WtOZZWA
# cloudflare.turnstile.secret-key=0x4AAAAAACDnJQXpdakjoCiBIXrdMsru-24
```

**Option B: Keep production keys (backend will still work with test tokens)**

The backend will accept test tokens even with production keys configured, so you can keep the production keys in the backend.

### Step 3: Restart Your Development Servers

1. **Restart Frontend**:
   ```bash
   cd frontend
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Restart Backend** (if you changed application.properties):
   ```bash
   cd backend
   # Stop current server (Ctrl+C)
   mvn spring-boot:run
   ```

### Step 4: Test

Navigate to your login page on `localhost` - the Turnstile widget should now work without errors.

## Alternative Solution: Add Localhost to Cloudflare Dashboard

If you prefer to use your production keys on localhost:

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **Turnstile** > Your Site
3. Edit the site configuration
4. Add `localhost` and `127.0.0.1` to the allowed domains
5. Keep your production keys in both frontend `.env` and backend `application.properties`

## Test Keys Information

Cloudflare provides test keys that:
- ✅ Always pass verification
- ✅ Work on any domain (including localhost)
- ✅ Are safe for development
- ⚠️ **MUST NOT be used in production**

**Test Keys:**
- Site Key: `1x00000000000000000000AA`
- Secret Key: `1x0000000000000000000000000000000AA`

## Production Deployment

When deploying to `mullaifarms.com`:

1. **Frontend**: Update `frontend/.env` (or use environment variables):
   ```env
   VITE_TURNSTILE_SITE_KEY=0x4AAAAAACDnJZY01WtOZZWA
   ```

2. **Backend**: Ensure `application.properties` has production keys:
   ```properties
   cloudflare.turnstile.site-key=0x4AAAAAACDnJZY01WtOZZWA
   cloudflare.turnstile.secret-key=0x4AAAAAACDnJQXpdakjoCiBIXrdMsru-24
   ```

## Error Codes Reference

- **110200**: Invalid site key or domain mismatch
- **110201**: Invalid secret key
- **110202**: Token expired or already used

For more information, see [Cloudflare Turnstile Documentation](https://developers.cloudflare.com/turnstile/).

