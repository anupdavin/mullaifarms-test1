# Tunnel Setup for Testing with Real Domain

This guide helps you test your application with `mullaifarms.com` Turnstile keys using a tunnel.

## Option 1: ngrok (Recommended - Easiest)

### Step 1: Install ngrok

1. Download ngrok from: https://ngrok.com/download
2. Extract the `ngrok.exe` file to a folder (e.g., `C:\ngrok\`)
3. Add ngrok to your PATH, or use the full path

### Step 2: Sign up and Get Auth Token

1. Sign up at https://dashboard.ngrok.com/signup (free account works)
2. Get your auth token from: https://dashboard.ngrok.com/get-started/your-authtoken
3. Authenticate:
   ```powershell
   ngrok config add-authtoken YOUR_AUTH_TOKEN
   ```

### Step 3: Start Tunnel for Frontend

In a new terminal:
```powershell
ngrok http 3000
```
(Or whatever port your frontend runs on - check with `npm run dev`)

### Step 4: Start Tunnel for Backend

In another terminal:
```powershell
ngrok http 8080
```

### Step 5: Update Cloudflare Turnstile Configuration

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) > Turnstile
2. Edit your Turnstile site
3. Add the ngrok domains to allowed hostnames:
   - Frontend: `xxxxx.ngrok-free.app` (or `xxxxx.ngrok.io`)
   - Backend: `yyyyy.ngrok-free.app` (or `yyyyy.ngrok.io`)

### Step 6: Update Frontend Configuration

Update `frontend/.env`:
```env
VITE_API_URL=https://your-backend-ngrok-url.ngrok-free.app/graphql
VITE_TURNSTILE_SITE_KEY=0x4AAAAAACDnJZY01WtOZZWA
```

### Step 7: Restart Frontend

```powershell
cd frontend
npm run dev
```

### Step 8: Access Your App

Visit your frontend ngrok URL (e.g., `https://xxxxx.ngrok-free.app`) in your browser.

## Option 2: Cloudflare Tunnel (cloudflared)

If you prefer using Cloudflare's own tunnel service:

### Step 1: Install cloudflared

Download from: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/

### Step 2: Authenticate

```powershell
cloudflared tunnel login
```

### Step 3: Create Tunnel

```powershell
cloudflared tunnel create mullaifarm-dev
```

### Step 4: Configure Tunnel

Create `config.yml`:
```yaml
tunnel: YOUR_TUNNEL_ID
credentials-file: C:\Users\MeenaDavin\.cloudflared\YOUR_TUNNEL_ID.json

ingress:
  - hostname: dev.mullaifarms.com  # Or use a subdomain
    service: http://localhost:3000
  - service: http_status:404
```

### Step 5: Run Tunnel

```powershell
cloudflared tunnel run mullaifarm-dev
```

## Important Notes

1. **Domain Configuration**: Make sure to add your tunnel domain to Cloudflare Turnstile allowed hostnames
2. **CORS**: Your backend CORS settings may need to include the tunnel domain
3. **HTTPS**: Both ngrok and Cloudflare Tunnel provide HTTPS automatically
4. **Temporary**: These tunnels are for testing only - use your real domain in production

## Quick ngrok Commands

```powershell
# Start frontend tunnel
ngrok http 3000

# Start backend tunnel (in another terminal)
ngrok http 8080

# View ngrok dashboard
# Visit http://localhost:4040 in your browser
```

## Troubleshooting

- **CORS errors**: Add tunnel domain to `spring.web.cors.allowed-origins` in `application.properties`
- **Turnstile still errors**: Make sure tunnel domain is added to Turnstile site configuration
- **Connection refused**: Ensure your local servers are running before starting tunnels

