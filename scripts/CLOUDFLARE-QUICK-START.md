# Cloudflare Tunnel Quick Start for mullaifarms.com

## ✅ Prerequisites
- [ ] Cloudflare account (free)
- [ ] Domain mullaifarms.com added to Cloudflare
- [ ] Domain nameservers pointing to Cloudflare

## 🚀 Quick Setup (5 Steps)

### Step 1: Authenticate (REQUIRED FIRST)
```powershell
cd C:\Users\MeenaDavin\AppData\Local\cloudflared
.\cloudflared.exe tunnel login
```
**This opens your browser. Select domain: mullaifarms.com**

### Step 2: Create Tunnel
```powershell
.\cloudflared.exe tunnel create mullaifarm-tunnel
```
**Copy the tunnel UUID that appears**

### Step 3: Update Config File
Edit: `C:\Users\MeenaDavin\.cloudflared\config.yml`

Replace `<TUNNEL-UUID>` with actual UUID from Step 2:
```yaml
tunnel: mullaifarm-tunnel
credentials-file: C:\Users\MeenaDavin\.cloudflared\<TUNNEL-UUID>.json

ingress:
  - hostname: mullaifarms.com
    service: http://localhost:3000
  - hostname: api.mullaifarms.com
    service: http://localhost:8080
  - service: http_status:404
```

### Step 4: Route DNS
```powershell
.\cloudflared.exe tunnel route dns mullaifarm-tunnel mullaifarms.com
.\cloudflared.exe tunnel route dns mullaifarm-tunnel api.mullaifarms.com
```

### Step 5: Start Everything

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

## 🌐 Access Your Site
- **Frontend**: https://mullaifarms.com
- **Backend**: https://api.mullaifarms.com
- **GraphQL**: https://api.mullaifarms.com/graphql

## ⚠️ Important Notes
1. Authentication MUST be done first (Step 1)
2. Keep all 3 terminals running
3. DNS propagation takes 5-10 minutes
4. Tunnel provides free SSL automatically

