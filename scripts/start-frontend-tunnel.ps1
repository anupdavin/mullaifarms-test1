# Start Cloudflare Tunnel for Frontend Only
# This script starts a Cloudflare tunnel to expose the frontend dev server

$ErrorActionPreference = "Stop"

# Check for cloudflared
$cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
if (-not (Test-Path $cloudflared)) {
    $cloudflared = "C:\Program Files\Cloudflare\cloudflared.exe"
    if (-not (Test-Path $cloudflared)) {
        Write-Host "❌ cloudflared not found!" -ForegroundColor Red
        Write-Host "Please install it first:" -ForegroundColor Yellow
        Write-Host "  1. Download from: https://github.com/cloudflare/cloudflared/releases/latest" -ForegroundColor White
        Write-Host "  2. Or run: .\scripts\setup-cloudflare-tunnel.ps1" -ForegroundColor White
        exit 1
    }
}

Write-Host "`n🌐 Starting Cloudflare Tunnel for Frontend" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

# Check if frontend is running
Write-Host "Checking frontend service..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Frontend is running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend is NOT running on port 3000" -ForegroundColor Red
    Write-Host "   Start it with: cd frontend && npm run dev" -ForegroundColor Yellow
    Write-Host "`nWaiting 5 seconds before starting tunnel anyway..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
}

# Check for tunnel configuration
$configDir = "$env:USERPROFILE\.cloudflared"
$configFile = "$configDir\frontend-tunnel-config.yml"

if (-not (Test-Path $configFile)) {
    Write-Host "`n⚠️  Frontend tunnel config not found. Creating it..." -ForegroundColor Yellow
    
    if (-not (Test-Path $configDir)) {
        New-Item -ItemType Directory -Path $configDir -Force | Out-Null
    }
    
    # Create a simple frontend-only config
    $configContent = @"
tunnel: mullaifarm-frontend-tunnel
credentials-file: $configDir\mullaifarm-frontend-tunnel.json

ingress:
  # Frontend dev server
  - hostname: frontend.mullaifarms.com
    service: http://localhost:3000
  
  # Catch-all
  - service: http_status:404
"@
    
    Set-Content -Path $configFile -Value $configContent -Force
    Write-Host "✅ Created config file: $configFile" -ForegroundColor Green
    Write-Host "`n⚠️  IMPORTANT: You need to:" -ForegroundColor Yellow
    Write-Host "  1. Create the tunnel: cloudflared tunnel create mullaifarm-frontend-tunnel" -ForegroundColor White
    Write-Host "  2. Route DNS: cloudflared tunnel route dns mullaifarm-frontend-tunnel frontend.mullaifarms.com" -ForegroundColor White
    Write-Host "`nOr use quick tunnel (no setup needed):" -ForegroundColor Cyan
    Write-Host "  cloudflared tunnel --url http://localhost:3000" -ForegroundColor White
    Write-Host "`nPress any key to continue with quick tunnel, or Ctrl+C to exit and set up named tunnel..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    
    # Use quick tunnel (no config needed)
    Write-Host "`n🚀 Starting quick tunnel (temporary URL)..." -ForegroundColor Cyan
    Write-Host "This will give you a temporary URL like: https://xxxxx.trycloudflare.com" -ForegroundColor White
    Write-Host "Press Ctrl+C to stop`n" -ForegroundColor Yellow
    & $cloudflared tunnel --url http://localhost:3000
    exit 0
}

Write-Host "`n🚀 Starting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "Config: $configFile" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "`nPress Ctrl+C to stop the tunnel`n" -ForegroundColor Yellow

# Start tunnel with config
& $cloudflared tunnel --config $configFile run

