# Combined Build and Start Script for MullaiFarm
# This script stops existing services, builds frontend and backend, then starts all services

$ErrorActionPreference = "Stop"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "MullaiFarm - Build and Start All Services" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$projectRoot = $PSScriptRoot
$frontendDir = "$projectRoot\frontend"
$backendDir = "$projectRoot\backend"

# ============================================
# Step 1: Stop Existing Services
# ============================================
Write-Host "Step 1: Stopping existing services..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

# Function to stop processes on a port
function Stop-ProcessOnPort {
    param([int]$Port, [string]$ServiceName)
    
    $connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($connections) {
        $processIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($processId in $processIds) {
            try {
                $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
                if ($process) {
                    Write-Host "  Stopping $ServiceName (PID: $processId)..." -ForegroundColor Yellow
                    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                }
            } catch {
                Write-Host "  Warning: Could not stop process $processId" -ForegroundColor Yellow
            }
        }
        Start-Sleep -Seconds 2
        Write-Host "  $ServiceName stopped" -ForegroundColor Green
    } else {
        Write-Host "  $ServiceName not running" -ForegroundColor Gray
    }
}

# Stop frontend (port 3000)
Stop-ProcessOnPort -Port 3000 -ServiceName "Frontend"

# Stop backend (port 8080)
Stop-ProcessOnPort -Port 8080 -ServiceName "Backend"

# Stop cloudflared processes
Write-Host "  Stopping Cloudflare Tunnel processes..." -ForegroundColor Yellow
$cloudflaredProcesses = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
if ($cloudflaredProcesses) {
    $cloudflaredProcesses | ForEach-Object {
        Write-Host "    Stopping cloudflared (PID: $($_.Id))..." -ForegroundColor Yellow
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    Write-Host "  Cloudflare Tunnel stopped" -ForegroundColor Green
} else {
    Write-Host "  Cloudflare Tunnel not running" -ForegroundColor Gray
}

Write-Host "`nAll existing services stopped.`n" -ForegroundColor Green

# ============================================
# Step 2: Prepare Frontend
# ============================================
Write-Host "Step 2: Preparing Frontend..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

Set-Location $frontendDir

if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: package.json not found in frontend directory" -ForegroundColor Red
    exit 1
}

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found. Please install Node.js." -ForegroundColor Red
    exit 1
}

Write-Host "  Node.js Version: $(node --version)" -ForegroundColor Cyan
Write-Host "  npm Version: $(npm --version)" -ForegroundColor Cyan

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "  Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to install frontend dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "  Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  Frontend dependencies already installed" -ForegroundColor Green
}

# ============================================
# Step 3: Prepare Backend
# ============================================
Write-Host "`nStep 3: Preparing Backend..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

Set-Location $backendDir

if (-not (Test-Path "pom.xml")) {
    Write-Host "ERROR: pom.xml not found in backend directory" -ForegroundColor Red
    exit 1
}

# Set Java environment
$JAVA_HOME_PATH = "C:\Program Files\Java\jdk-21.0.4"
if (-not (Test-Path $JAVA_HOME_PATH)) {
    Write-Host "ERROR: Java JDK not found at $JAVA_HOME_PATH" -ForegroundColor Red
    Write-Host "Please install Java 21 or update the path in this script." -ForegroundColor Yellow
    exit 1
}

$env:JAVA_HOME = $JAVA_HOME_PATH
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Write-Host "  Java Home: $env:JAVA_HOME" -ForegroundColor Cyan
try {
    $null = java -version 2>&1
} catch {
    # Java version check - output goes to stderr, ignore errors
}

# Check Maven
if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Maven not found. Please install Maven." -ForegroundColor Red
    exit 1
}

Write-Host "  Maven Version: $(mvn -version | Select-Object -First 1)" -ForegroundColor Cyan
Write-Host "  Backend ready" -ForegroundColor Green

# ============================================
# Step 4: Start All Services
# ============================================
Write-Host "`nStep 4: Starting All Services..." -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray

# Start Backend
Write-Host "  Starting Backend..." -ForegroundColor Cyan
$backendCommand = "cd '$backendDir'; `$env:JAVA_HOME = '$JAVA_HOME_PATH'; `$env:PATH = `"`$env:JAVA_HOME\bin;`$env:PATH`"; Write-Host 'Starting Backend on http://localhost:8080' -ForegroundColor Green; mvn spring-boot:run"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCommand -WindowStyle Normal
Start-Sleep -Seconds 3

# Start Frontend (dev server)
Write-Host "  Starting Frontend..." -ForegroundColor Cyan
$frontendCommand = "cd '$frontendDir'; Write-Host 'Starting Frontend on http://localhost:3000' -ForegroundColor Green; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCommand -WindowStyle Normal
Start-Sleep -Seconds 3

# Start Cloudflare Tunnel
Write-Host "  Starting Cloudflare Tunnel..." -ForegroundColor Cyan

# Find cloudflared
$cloudflared = "$projectRoot\cloudflared.exe"
if (-not (Test-Path $cloudflared)) {
    $cloudflared = "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
    if (-not (Test-Path $cloudflared)) {
        Write-Host "  WARNING: cloudflared not found!" -ForegroundColor Yellow
        Write-Host "     Tunnel will not be started." -ForegroundColor Yellow
        Write-Host "     Download from: https://github.com/cloudflare/cloudflared/releases" -ForegroundColor Yellow
    } else {
        $tunnelCommand = "cd '$projectRoot'; Write-Host 'Starting Cloudflare Tunnel...' -ForegroundColor Green; & '$cloudflared' tunnel --url http://localhost:3000"
        Start-Process powershell -ArgumentList "-NoExit", "-Command", $tunnelCommand -WindowStyle Normal
        Write-Host "  Cloudflare Tunnel starting..." -ForegroundColor Green
    }
} else {
    $tunnelCommand = "cd '$projectRoot'; Write-Host 'Starting Cloudflare Tunnel...' -ForegroundColor Green; & '$cloudflared' tunnel --url http://localhost:3000"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $tunnelCommand -WindowStyle Normal
    Write-Host "  Cloudflare Tunnel starting..." -ForegroundColor Green
}

# Wait a bit for services to start
Write-Host "`nWaiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# ============================================
# Summary
# ============================================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "All Services Started!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Services:" -ForegroundColor White
Write-Host "  - Backend:    http://localhost:8080" -ForegroundColor Green
Write-Host "  - Frontend:   http://localhost:3000" -ForegroundColor Green
Write-Host "  - GraphQL:    http://localhost:8080/graphql" -ForegroundColor Green
Write-Host "  - GraphiQL:   http://localhost:8080/graphiql" -ForegroundColor Green
Write-Host "  - Tunnel:     Check the tunnel window for URL" -ForegroundColor Green

Write-Host "`nEach service is running in its own PowerShell window." -ForegroundColor Yellow
Write-Host "Close the windows or press Ctrl+C in each to stop the services.`n" -ForegroundColor Yellow

# Return to project root
Set-Location $projectRoot

