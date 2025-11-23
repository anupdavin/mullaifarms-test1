# Cloudflare Tunnel Setup Script for MullaiFarm
# This script sets up Cloudflare Tunnel to expose the app on mullaifarms.com

Write-Host "`n🌐 Cloudflare Tunnel Setup for MullaiFarm" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

# Step 1: Check/Install cloudflared
Write-Host "Step 1: Checking cloudflared installation..." -ForegroundColor Cyan
$cloudflaredPath = "C:\Program Files\Cloudflare\cloudflared.exe"
$cloudflaredLocal = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"

if (Test-Path $cloudflaredPath) {
    $cloudflared = $cloudflaredPath
    Write-Host "✅ Found cloudflared at: $cloudflared" -ForegroundColor Green
} elseif (Test-Path $cloudflaredLocal) {
    $cloudflared = $cloudflaredLocal
    Write-Host "✅ Found cloudflared at: $cloudflared" -ForegroundColor Green
} else {
    Write-Host "❌ cloudflared not found. Installing..." -ForegroundColor Yellow
    
    # Download cloudflared
    $downloadUrl = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    $downloadPath = "$env:TEMP\cloudflared.exe"
    
    Write-Host "Downloading cloudflared..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri $downloadUrl -OutFile $downloadPath -ErrorAction Stop
        Write-Host "✅ Downloaded cloudflared" -ForegroundColor Green
        
        # Install to local app data
        $installDir = "$env:LOCALAPPDATA\cloudflared"
        if (-not (Test-Path $installDir)) {
            New-Item -ItemType Directory -Path $installDir -Force | Out-Null
        }
        
        Copy-Item $downloadPath -Destination "$installDir\cloudflared.exe" -Force
        $cloudflared = "$installDir\cloudflared.exe"
        Write-Host "✅ Installed cloudflared to: $cloudflared" -ForegroundColor Green
        
        # Add to PATH for current session
        $env:PATH += ";$installDir"
    } catch {
        Write-Host "❌ Failed to download cloudflared: $_" -ForegroundColor Red
        Write-Host "`nPlease download manually from: https://github.com/cloudflare/cloudflared/releases" -ForegroundColor Yellow
        exit 1
    }
}

# Step 2: Authenticate with Cloudflare
Write-Host "`nStep 2: Cloudflare Authentication" -ForegroundColor Cyan
Write-Host "You need to:" -ForegroundColor Yellow
Write-Host "1. Have a Cloudflare account" -ForegroundColor White
Write-Host "2. Have mullaifarms.com added to your Cloudflare account" -ForegroundColor White
Write-Host "3. Login to Cloudflare Tunnel" -ForegroundColor White
Write-Host "`nRunning cloudflared login..." -ForegroundColor Cyan
Write-Host "This will open a browser window for authentication." -ForegroundColor Yellow

Start-Process $cloudflared -ArgumentList "tunnel login" -Wait -NoNewWindow

# Step 3: Create tunnel
Write-Host "`nStep 3: Creating tunnel..." -ForegroundColor Cyan
$tunnelName = "mullaifarm-tunnel"

try {
    & $cloudflared tunnel create $tunnelName 2>&1 | ForEach-Object { Write-Host $_ -ForegroundColor White }
    Write-Host "✅ Tunnel created: $tunnelName" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Tunnel may already exist or error occurred" -ForegroundColor Yellow
}

# Step 4: Create config file
Write-Host "`nStep 4: Creating tunnel configuration..." -ForegroundColor Cyan

$configDir = "$env:USERPROFILE\.cloudflared"
if (-not (Test-Path $configDir)) {
    New-Item -ItemType Directory -Path $configDir -Force | Out-Null
}

$configFile = "$configDir\config.yml"
$configContent = @"
tunnel: $tunnelName
credentials-file: $configDir\$tunnelName.json

ingress:
  # Frontend
  - hostname: mullaifarms.com
    service: http://localhost:3000
  
  # Backend API
  - hostname: api.mullaifarms.com
    service: http://localhost:8080
  
  # Catch-all
  - service: http_status:404
"@

Set-Content -Path $configFile -Value $configContent -Force
Write-Host "✅ Configuration saved to: $configFile" -ForegroundColor Green

# Step 5: Route DNS
Write-Host "`nStep 5: Routing DNS..." -ForegroundColor Cyan
Write-Host "This will create DNS records for:" -ForegroundColor Yellow
Write-Host "  - mullaifarms.com -> Frontend" -ForegroundColor White
Write-Host "  - api.mullaifarms.com -> Backend API" -ForegroundColor White

try {
    & $cloudflared tunnel route dns $tunnelName mullaifarms.com 2>&1 | ForEach-Object { Write-Host $_ -ForegroundColor White }
    & $cloudflared tunnel route dns $tunnelName api.mullaifarms.com 2>&1 | ForEach-Object { Write-Host $_ -ForegroundColor White }
    Write-Host "✅ DNS routes configured" -ForegroundColor Green
} catch {
    Write-Host "⚠️ DNS routing may need manual configuration in Cloudflare dashboard" -ForegroundColor Yellow
}

# Step 6: Create startup script
Write-Host "`nStep 6: Creating startup script..." -ForegroundColor Cyan

$startScript = @"
# Start Cloudflare Tunnel for MullaiFarm
# Run this script to start the tunnel

Write-Host "Starting Cloudflare Tunnel..." -ForegroundColor Green
Write-Host "Tunnel: $tunnelName" -ForegroundColor Cyan
Write-Host "Domain: mullaifarms.com" -ForegroundColor Cyan
Write-Host "`nMake sure both frontend and backend are running:" -ForegroundColor Yellow
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  Backend: http://localhost:8080" -ForegroundColor White
Write-Host "`nStarting tunnel..." -ForegroundColor Cyan

& "$cloudflared" tunnel run $tunnelName
"@

Set-Content -Path ".\scripts\start-tunnel.ps1" -Value $startScript -Force
Write-Host "✅ Startup script created: scripts\start-tunnel.ps1" -ForegroundColor Green

Write-Host "`n✅ Setup Complete!" -ForegroundColor Green
Write-Host "`nNext Steps:" -ForegroundColor Yellow
Write-Host "1. Make sure mullaifarms.com is in your Cloudflare account" -ForegroundColor White
Write-Host "2. Start frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "3. Start backend: cd backend && mvn spring-boot:run" -ForegroundColor White
Write-Host "4. Start tunnel: .\scripts\start-tunnel.ps1" -ForegroundColor White
Write-Host "`nYour app will be available at:" -ForegroundColor Cyan
Write-Host "  https://mullaifarms.com" -ForegroundColor Green
Write-Host "  https://api.mullaifarms.com" -ForegroundColor Green

