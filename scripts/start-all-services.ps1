# Start All Services for MullaiFarm
# This script starts frontend, backend, and Cloudflare tunnel

Write-Host "`n🚀 Starting MullaiFarm Services" -ForegroundColor Green
Write-Host "================================`n" -ForegroundColor Green

$cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
$projectRoot = Split-Path -Parent $PSScriptRoot

# Check if cloudflared exists
if (-not (Test-Path $cloudflared)) {
    Write-Host "❌ cloudflared not found at: $cloudflared" -ForegroundColor Red
    Write-Host "Please install cloudflared first." -ForegroundColor Yellow
    exit 1
}

# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $null -ne $connection
}

# Check services
Write-Host "Checking services..." -ForegroundColor Cyan

if (Test-Port 3000) {
    Write-Host "✅ Frontend already running on port 3000" -ForegroundColor Green
} else {
    Write-Host "⚠️ Frontend not running on port 3000" -ForegroundColor Yellow
    Write-Host "Starting frontend..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\frontend'; npm run dev" -WindowStyle Normal
    Start-Sleep -Seconds 3
}

if (Test-Port 8080) {
    Write-Host "✅ Backend already running on port 8080" -ForegroundColor Green
} else {
    Write-Host "⚠️ Backend not running on port 8080" -ForegroundColor Yellow
    Write-Host "Starting backend..." -ForegroundColor Cyan
    $backendCommand = "cd '$projectRoot\backend'; `$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.4'; `$env:PATH = `"`$env:JAVA_HOME\\bin;`$env:PATH`"; mvn spring-boot:run"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCommand -WindowStyle Normal
    Start-Sleep -Seconds 5
}

Write-Host "`nStarting Cloudflare Tunnel..." -ForegroundColor Cyan
Write-Host "Tunnel: mullaifarm-tunnel" -ForegroundColor White
Write-Host "Domain: mullaifarms.com" -ForegroundColor White
Write-Host "`nPress Ctrl+C to stop the tunnel`n" -ForegroundColor Yellow

# Start tunnel (this will block)
& $cloudflared tunnel run mullaifarm-tunnel

