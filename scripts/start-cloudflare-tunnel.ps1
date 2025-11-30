# Start Cloudflare Tunnel for MullaiFarm
# Make sure frontend and backend are running first!

$ErrorActionPreference = "Stop"

# Check for cloudflared in multiple locations
$cloudflared = ".\cloudflared.exe"
if (-not (Test-Path $cloudflared)) {
    $cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
    if (-not (Test-Path $cloudflared)) {
        $cloudflared = "C:\Program Files\Cloudflare\cloudflared.exe"
        if (-not (Test-Path $cloudflared)) {
            Write-Host "❌ cloudflared not found!" -ForegroundColor Red
            Write-Host "Please install it first. See scripts/cloudflare-tunnel-setup.md" -ForegroundColor Yellow
            exit 1
        }
    }
}

Write-Host "`n🌐 Starting Cloudflare Tunnel for MullaiFarm" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

# Check if services are running
Write-Host "Checking services..." -ForegroundColor Cyan

try {
    $frontendCheck = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Frontend is running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend is NOT running on port 3000" -ForegroundColor Red
    Write-Host "   Start it with: cd frontend && npm run dev" -ForegroundColor Yellow
}

try {
    $backendCheck = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Backend is running on port 8080" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend is NOT running on port 8080" -ForegroundColor Red
    Write-Host "   Start it with: cd backend && mvn spring-boot:run" -ForegroundColor Yellow
}

# Stop any existing tunnel processes
$existingTunnels = Get-Process -Name cloudflared -ErrorAction SilentlyContinue
if ($existingTunnels) {
    Write-Host "`n⚠️  Stopping existing tunnel processes..." -ForegroundColor Yellow
    Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

Write-Host "`nStarting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "Tunnel: mullaifarm-tunnel" -ForegroundColor White
Write-Host "Domain: mullaifarms.com" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "Backend: http://localhost:8080" -ForegroundColor White
Write-Host "`nPress Ctrl+C to stop the tunnel`n" -ForegroundColor Yellow

# Start tunnel with logging
$logFile = Join-Path $PSScriptRoot "..\tunnel.log"
try {
    & $cloudflared tunnel run mullaifarm-tunnel 2>&1 | Tee-Object -FilePath $logFile -Append
} catch {
    Write-Host "`n❌ Tunnel failed to start: $_" -ForegroundColor Red
    exit 1
}

