# Cloudflare Tunnel Setup Guide for MullaiFarm

## Prerequisites

1. **Cloudflare Account** (free account works)
2. **Domain**: mullaifarms.com must be added to your Cloudflare account
3. **DNS**: Domain nameservers must point to Cloudflare

## Step-by-Step Setup

### Step 1: Install cloudflared

Download from: https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe

Or run:
```powershell
$installDir = "$env:LOCALAPPDATA\cloudflared"
New-Item -ItemType Directory -Path $installDir -Force
Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile "$installDir\cloudflared.exe"
```

### Step 2: Authenticate

```powershell
$cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
& $cloudflared tunnel login
```

This will open a browser window. Select your domain (mullaifarms.com) when prompted.

### Step 3: Create Tunnel

```powershell
& $cloudflared tunnel create mullaifarm-tunnel
```

### Step 4: Create Configuration File

Create file: `%USERPROFILE%\.cloudflared\config.yml`

```yaml
tunnel: mullaifarm-tunnel
credentials-file: C:\Users\MeenaDavin\.cloudflared\<TUNNEL-UUID>.json

ingress:
  # Frontend - Main Domain
  - hostname: mullaifarms.com
    service: http://localhost:3000
  
  # Backend API - Subdomain
  - hostname: api.mullaifarms.com
    service: http://localhost:8080
  
  # GraphQL - Subdomain (optional)
  - hostname: graphql.mullaifarms.com
    service: http://localhost:8080
  
  # Catch-all
  - service: http_status:404
```

**Important**: Replace `<TUNNEL-UUID>` with the actual UUID from Step 3.

### Step 5: Route DNS

```powershell
& $cloudflared tunnel route dns mullaifarm-tunnel mullaifarms.com
& $cloudflared tunnel route dns mullaifarm-tunnel api.mullaifarms.com
```

Or manually in Cloudflare Dashboard:
- Go to DNS settings for mullaifarms.com
- Add CNAME records:
  - `@` → `<TUNNEL-UUID>.cfargotunnel.com` (Proxied)
  - `api` → `<TUNNEL-UUID>.cfargotunnel.com` (Proxied)

### Step 6: Start Tunnel

```powershell
& $cloudflared tunnel run mullaifarm-tunnel
```

## Running as Windows Service (Optional)

To run tunnel automatically on startup:

```powershell
& $cloudflared service install
& $cloudflared service start
```

## Quick Start Script

See `scripts/start-cloudflare-tunnel.ps1` for automated startup.

## Troubleshooting

1. **Check tunnel status**: `cloudflared tunnel list`
2. **View logs**: Check console output when running tunnel
3. **Verify DNS**: Use `nslookup mullaifarms.com` to check DNS propagation
4. **Check services**: Ensure frontend (port 3000) and backend (port 8080) are running

## URLs After Setup

- Frontend: https://mullaifarms.com
- Backend API: https://api.mullaifarms.com
- GraphQL: https://api.mullaifarms.com/graphql

