# Frontend Cloudflare Tunnel Setup

This guide helps you host your frontend using Cloudflare Tunnel.

## Quick Start (Temporary URL - No Setup Required)

The easiest way to get started is using Cloudflare's quick tunnel feature:

1. **Start your frontend:**
   ```powershell
   cd frontend
   npm run dev
   ```

2. **In another terminal, start a quick tunnel:**
   ```powershell
   cloudflared tunnel --url http://localhost:3000
   ```

   This will give you a temporary URL like: `https://xxxxx.trycloudflare.com`

3. **Access your frontend:**
   Open the URL shown in your browser.

**Note:** Quick tunnels are temporary and the URL changes each time you restart.

## Permanent Setup (Named Tunnel)

For a permanent setup with your own domain:

### Step 1: Install cloudflared

If you haven't already, install cloudflared:

```powershell
.\scripts\setup-frontend-tunnel.ps1
```

Or download manually from: https://github.com/cloudflare/cloudflared/releases

### Step 2: Authenticate

```powershell
cloudflared tunnel login
```

This will open a browser window for authentication.

### Step 3: Create Tunnel

```powershell
cloudflared tunnel create mullaifarm-frontend-tunnel
```

### Step 4: Configure Tunnel

The setup script will create a config file at: `%USERPROFILE%\.cloudflared\frontend-tunnel-config.yml`

Or create it manually:

```yaml
tunnel: mullaifarm-frontend-tunnel
credentials-file: C:\Users\YourUsername\.cloudflared\mullaifarm-frontend-tunnel.json

ingress:
  - hostname: frontend.mullaifarms.com
    service: http://localhost:3000
  - service: http_status:404
```

### Step 5: Route DNS

```powershell
cloudflared tunnel route dns mullaifarm-frontend-tunnel frontend.mullaifarms.com
```

Or manually in Cloudflare Dashboard:
1. Go to https://dash.cloudflare.com
2. Select your domain (mullaifarms.com)
3. Go to DNS → Records
4. Add CNAME record:
   - Name: `frontend` (or your subdomain)
   - Target: `mullaifarm-frontend-tunnel.cfargotunnel.com`
   - Proxy: Enabled (orange cloud)

### Step 6: Start Tunnel

```powershell
.\scripts\start-frontend-tunnel.ps1
```

Or manually:

```powershell
cloudflared tunnel --config %USERPROFILE%\.cloudflared\frontend-tunnel-config.yml run
```

## Using the Scripts

### Automated Setup

Run the setup script once:

```powershell
.\scripts\setup-frontend-tunnel.ps1
```

This will:
- Check/install cloudflared
- Guide you through authentication
- Create the tunnel
- Create configuration file
- Set up DNS routing

### Starting the Tunnel

After setup, start the tunnel:

```powershell
.\scripts\start-frontend-tunnel.ps1
```

Make sure your frontend is running first:

```powershell
cd frontend
npm run dev
```

## Configuration Options

### Different Hostname

If you want to use a different hostname (e.g., `dev.mullaifarms.com`):

1. Edit the config file: `%USERPROFILE%\.cloudflared\frontend-tunnel-config.yml`
2. Change the hostname in the ingress section
3. Update DNS routing:
   ```powershell
   cloudflared tunnel route dns mullaifarm-frontend-tunnel dev.mullaifarms.com
   ```

### Different Port

If your frontend runs on a different port, update the config file:

```yaml
ingress:
  - hostname: frontend.mullaifarms.com
    service: http://localhost:5173  # Change port here
```

## Troubleshooting

### Frontend Not Accessible

1. **Check if frontend is running:**
   ```powershell
   # Test locally
   curl http://localhost:3000
   ```

2. **Check tunnel status:**
   Look for errors in the tunnel output

3. **Check DNS:**
   ```powershell
   nslookup frontend.mullaifarms.com
   ```

### CORS Issues

If you see CORS errors, make sure your backend CORS settings include your tunnel domain.

### Tunnel Won't Start

1. **Check credentials:**
   Make sure `%USERPROFILE%\.cloudflared\mullaifarm-frontend-tunnel.json` exists

2. **Check config:**
   Verify the config file path and format

3. **Check tunnel exists:**
   ```powershell
   cloudflared tunnel list
   ```

### DNS Not Working

1. **Check DNS propagation:**
   ```powershell
   nslookup frontend.mullaifarms.com
   ```

2. **Verify in Cloudflare Dashboard:**
   - Go to DNS → Records
   - Make sure the CNAME record exists
   - Make sure it's proxied (orange cloud icon)

3. **Re-route DNS:**
   ```powershell
   cloudflared tunnel route dns mullaifarm-frontend-tunnel frontend.mullaifarms.com
   ```

## Running as a Service (Optional)

To run the tunnel as a Windows service:

```powershell
cloudflared service install
cloudflared tunnel run mullaifarm-frontend-tunnel
```

## Quick Tunnel vs Named Tunnel

| Feature | Quick Tunnel | Named Tunnel |
|---------|-------------|--------------|
| Setup | None | Requires setup |
| URL | Temporary (changes) | Permanent (your domain) |
| Best for | Testing | Production |
| Command | `cloudflared tunnel --url http://localhost:3000` | `cloudflared tunnel run mullaifarm-frontend-tunnel` |

## Notes

- The frontend dev server must be running before starting the tunnel
- Quick tunnels are great for testing but URLs change on restart
- Named tunnels require a Cloudflare account and domain
- Make sure your domain is added to Cloudflare before setting up DNS

