# Service Monitoring Script
# Monitors frontend, backend, and tunnel services

$ErrorActionPreference = "Continue"

Write-Host "`n=== MullaiFarm Services Monitor ===" -ForegroundColor Cyan
Write-Host "====================================`n" -ForegroundColor Cyan

# Check Frontend
Write-Host "Frontend (Port 3000):" -ForegroundColor Yellow
$frontendPort = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($frontendPort) {
    Write-Host "  ✅ Running (PID: $($frontendPort.OwningProcess))" -ForegroundColor Green
} else {
    Write-Host "  ❌ Not running" -ForegroundColor Red
}

# Check Backend
Write-Host "`nBackend (Port 8080):" -ForegroundColor Yellow
$backendPort = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($backendPort) {
    Write-Host "  ✅ Running (PID: $($backendPort.OwningProcess))" -ForegroundColor Green
} else {
    Write-Host "  ❌ Not running" -ForegroundColor Red
    if (Test-Path "backend\backend_startup.log") {
        Write-Host "  Checking logs..." -ForegroundColor Gray
        $log = Get-Content "backend\backend_startup.log" -ErrorAction SilentlyContinue
        $errors = $log | Select-String -Pattern "ERROR|Exception|Failed|ClassNotFoundException" | Select-Object -Last 3
        if ($errors) {
            Write-Host "  Recent errors:" -ForegroundColor Red
            $errors | ForEach-Object { Write-Host "    $_" -ForegroundColor Red }
        }
        if ($log -match "Started MullaiFarmApplication") {
            Write-Host "  ℹ️  Backend appears to have started in logs" -ForegroundColor Yellow
        }
    }
}

# Check Tunnel
Write-Host "`nCloudflare Tunnel:" -ForegroundColor Yellow
$tunnelProcess = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
if ($tunnelProcess) {
    Write-Host "  ✅ Running (PID: $($tunnelProcess.Id))" -ForegroundColor Green
} else {
    Write-Host "  ❌ Not running" -ForegroundColor Red
}

Write-Host ""
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

