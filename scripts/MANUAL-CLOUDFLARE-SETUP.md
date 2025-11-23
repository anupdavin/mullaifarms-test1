# Manual Cloudflare Tunnel Setup for mullaifarms.com

## Prerequisites Checklist

- [ ] Cloudflare account (free)
- [ ] Domain mullaifarms.com added to Cloudflare
- [ ] Domain nameservers pointing to Cloudflare

## Step 1: Download cloudflared

1. Go to: https://github.com/cloudflare/cloudflared/releases/latest
2. Download: `cloudflared-windows-amd64.exe`
3. Save to: `C:\Users\MeenaDavin\AppData\Local\cloudflared\cloudflared.exe`
4. Or add to PATH for easier access

## Step 2: Authenticate

Open PowerShell and run:
```powershell
cd C:\Users\MeenaDavin\AppData\Local\cloudflared
.\cloudflared.exe tunnel login
```

This opens your browser. Select domain: **mullaifarms.com**

## Step 3: Create Tunnel

```powershell
.\cloudflared.exe tunnel create mullaifarm-tunnel
```

Note the tunnel UUID that's displayed.

## Step 4: Create Config File

Create file: `C:\Users\MeenaDavin\.cloudflared\config.yml`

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
  
  # Catch-all
  - service: http_status:404
```

**Replace `<TUNNEL-UUID>` with actual UUID from Step 3**

## Step 5: Route DNS

```powershell
.\cloudflared.exe tunnel route dns mullaifarm-tunnel mullaifarms.com
.\cloudflared.exe tunnel route dns mullaifarm-tunnel api.mullaifarms.com
```

Or manually in Cloudflare Dashboard:
1. Go to DNS settings for mullaifarms.com
2. Add CNAME records:
   - **Name**: `@` → **Target**: `<TUNNEL-UUID>.cfargotunnel.com` (Proxied ✅)
   - **Name**: `api` → **Target**: `<TUNNEL-UUID>.cfargotunnel.com` (Proxied ✅)

## Step 6: Start Services

**Terminal 1 - Frontend:**
```powershell
cd C:\Users\MeenaDavin\mullaifarm\frontend
npm run dev
```

**Terminal 2 - Backend:**
```powershell
cd C:\Users\MeenaDavin\mullaifarm\backend
mvn spring-boot:run
```

**Terminal 3 - Tunnel:**
```powershell
cd C:\Users\MeenaDavin\AppData\Local\cloudflared
.\cloudflared.exe tunnel run mullaifarm-tunnel
```

## Step 7: Access Your Site

- Frontend: https://mullaifarms.com
- Backend API: https://api.mullaifarms.com
- GraphQL: https://api.mullaifarms.com/graphql

## Running as Windows Service (Optional)

To run tunnel automatically:

```powershell
.\cloudflared.exe service install
.\cloudflared.exe service start
```

## Troubleshooting

1. **Check tunnel status**: `.\cloudflared.exe tunnel list`
2. **View tunnel info**: `.\cloudflared.exe tunnel info mullaifarm-tunnel`
3. **Check DNS**: `nslookup mullaifarms.com`
4. **Verify services**: Ensure ports 3000 and 8080 are running
5. **Check logs**: Tunnel output shows connection status

## Important Notes

- Keep tunnel running for site to be accessible
- Frontend and backend must be running locally
- DNS propagation can take 5-10 minutes
- Tunnel provides free SSL/HTTPS automatically

