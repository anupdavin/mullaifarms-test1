# Frontend Startup Script
# This script starts the MullaiFarm frontend development server

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting MullaiFarm Frontend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Change to frontend directory
Set-Location $PSScriptRoot\frontend
if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: package.json not found. Are you in the correct directory?" -ForegroundColor Red
    exit 1
}

# Check if Node.js is available
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found. Please install Node.js." -ForegroundColor Red
    exit 1
}

Write-Host "Node.js Version:" -ForegroundColor Green
node --version

Write-Host "npm Version:" -ForegroundColor Green
npm --version

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "`nnode_modules not found. Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
}

# Check if port 3000 is available
$portInUse = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($portInUse) {
    Write-Host "`nWARNING: Port 3000 is already in use!" -ForegroundColor Yellow
    Write-Host "Process ID: $($portInUse.OwningProcess)" -ForegroundColor Yellow
    $response = Read-Host "Do you want to stop it and continue? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Stop-Process -Id $portInUse.OwningProcess -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        Write-Host "Process stopped. Continuing..." -ForegroundColor Green
    } else {
        Write-Host "Aborted." -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Starting Vite development server..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Frontend will be available at: http://localhost:3000" -ForegroundColor Green
Write-Host "Backend API: http://localhost:8080" -ForegroundColor Green
Write-Host "`nPress Ctrl+C to stop the server`n" -ForegroundColor Yellow

# Start the frontend
try {
    npm run dev
} catch {
    Write-Host "`nERROR: Failed to start frontend" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

