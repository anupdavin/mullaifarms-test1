# Start Cloudflare Tunnel for Frontend
# This script starts a quick tunnel and displays the URL

Write-Host "`n🌐 Starting Cloudflare Tunnel for Frontend" -ForegroundColor Green
Write-Host "==========================================`n" -ForegroundColor Green

# Check if frontend is running
Write-Host "Checking frontend service..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✅ Frontend is running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "❌ Frontend is NOT running on port 3000" -ForegroundColor Red
    Write-Host "   Please start it first with: cd frontend && npm run dev" -ForegroundColor Yellow
    exit 1
}

# Check for cloudflared
$cloudflared = ".\cloudflared.exe"
if (-not (Test-Path $cloudflared)) {
    $cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
    if (-not (Test-Path $cloudflared)) {
        Write-Host "❌ cloudflared not found!" -ForegroundColor Red
        Write-Host "   Download from: https://github.com/cloudflare/cloudflared/releases" -ForegroundColor Yellow
        exit 1
    }
}

Write-Host "`n🚀 Starting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "Forwarding: http://localhost:3000" -ForegroundColor White
Write-Host "`nThe tunnel URL will appear below:" -ForegroundColor Yellow
Write-Host "Look for a line like: https://xxxxx.trycloudflare.com`n" -ForegroundColor White
Write-Host "Press Ctrl+C to stop the tunnel`n" -ForegroundColor Yellow
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Start tunnel (this will output the URL)
& $cloudflared tunnel --url http://localhost:3000

