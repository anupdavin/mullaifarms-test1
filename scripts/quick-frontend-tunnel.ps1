# Quick Frontend Tunnel - No Setup Required
# This script starts a temporary Cloudflare tunnel for the frontend
# Perfect for quick testing - URL will be temporary

$ErrorActionPreference = "Stop"

Write-Host "`n🚀 Quick Frontend Tunnel (Temporary URL)" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

# Check for cloudflared
$cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
if (-not (Test-Path $cloudflared)) {
    $cloudflared = "C:\Program Files\Cloudflare\cloudflared.exe"
    if (-not (Test-Path $cloudflared)) {
        Write-Host "❌ cloudflared not found!" -ForegroundColor Red
        Write-Host "`nInstalling cloudflared..." -ForegroundColor Yellow
        
        $downloadUrl = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
        $installDir = "$env:LOCALAPPDATA\cloudflared"
        
        if (-not (Test-Path $installDir)) {
            New-Item -ItemType Directory -Path $installDir -Force | Out-Null
        }
        
        try {
            $downloadPath = "$env:TEMP\cloudflared.exe"
            Write-Host "Downloading cloudflared..." -ForegroundColor Cyan
            Invoke-WebRequest -Uri $downloadUrl -OutFile $downloadPath -ErrorAction Stop
            Copy-Item $downloadPath -Destination "$installDir\cloudflared.exe" -Force
            $cloudflared = "$installDir\cloudflared.exe"
            Write-Host "✅ Installed cloudflared" -ForegroundColor Green
        } catch {
            Write-Host "❌ Failed to download cloudflared: $_" -ForegroundColor Red
            Write-Host "Please download manually from: https://github.com/cloudflare/cloudflared/releases" -ForegroundColor Yellow
            exit 1
        }
    }
}

# Check if frontend is running
Write-Host "Checking frontend service..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Frontend is running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Frontend is NOT running on port 3000" -ForegroundColor Yellow
    Write-Host "   Start it with: cd frontend && npm run dev" -ForegroundColor White
    Write-Host "`nStarting tunnel anyway - make sure to start frontend in another terminal!" -ForegroundColor Yellow
    Start-Sleep -Seconds 3
}

Write-Host "`n🌐 Starting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "This will give you a temporary URL like: https://xxxxx.trycloudflare.com" -ForegroundColor White
Write-Host "The URL will be shown below - copy it to access your frontend!" -ForegroundColor White
Write-Host "`n⚠️  Note: This URL is temporary and will change when you restart the tunnel" -ForegroundColor Yellow
Write-Host "For a permanent URL, use: .\scripts\setup-frontend-tunnel.ps1" -ForegroundColor Yellow
Write-Host "`nPress Ctrl+C to stop the tunnel`n" -ForegroundColor White
Write-Host "=" * 50 -ForegroundColor Gray
Write-Host ""

# Start quick tunnel
& $cloudflared tunnel --url http://localhost:3000

