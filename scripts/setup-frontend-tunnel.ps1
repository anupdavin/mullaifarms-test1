# Setup Cloudflare Tunnel for Frontend Only
# This script sets up a dedicated tunnel for the frontend

$ErrorActionPreference = "Stop"

Write-Host "`n🌐 Cloudflare Tunnel Setup for Frontend" -ForegroundColor Green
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

$loginChoice = Read-Host "`nDo you want to login now? (Y/n)"
if ($loginChoice -ne "n" -and $loginChoice -ne "N") {
    Start-Process $cloudflared -ArgumentList "tunnel login" -Wait -NoNewWindow
}

# Step 3: Create tunnel
Write-Host "`nStep 3: Creating tunnel..." -ForegroundColor Cyan
$tunnelName = "mullaifarm-frontend-tunnel"

Write-Host "Creating tunnel: $tunnelName" -ForegroundColor White
try {
    & $cloudflared tunnel create $tunnelName 2>&1 | ForEach-Object { Write-Host $_ -ForegroundColor White }
    Write-Host "✅ Tunnel created: $tunnelName" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Tunnel may already exist or error occurred" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (Y/n)"
    if ($continue -eq "n" -or $continue -eq "N") {
        exit 1
    }
}

# Step 4: Create config file
Write-Host "`nStep 4: Creating tunnel configuration..." -ForegroundColor Cyan

$configDir = "$env:USERPROFILE\.cloudflared"
if (-not (Test-Path $configDir)) {
    New-Item -ItemType Directory -Path $configDir -Force | Out-Null
}

$configFile = "$configDir\frontend-tunnel-config.yml"

# Ask for hostname
Write-Host "`nWhat hostname do you want to use for the frontend?" -ForegroundColor Yellow
Write-Host "Examples:" -ForegroundColor White
Write-Host "  - frontend.mullaifarms.com" -ForegroundColor Cyan
Write-Host "  - dev.mullaifarms.com" -ForegroundColor Cyan
Write-Host "  - app.mullaifarms.com" -ForegroundColor Cyan
$hostname = Read-Host "Hostname (default: frontend.mullaifarms.com)"
if ([string]::IsNullOrWhiteSpace($hostname)) {
    $hostname = "frontend.mullaifarms.com"
}

$configContent = @"
tunnel: $tunnelName
credentials-file: $configDir\$tunnelName.json

ingress:
  # Frontend dev server
  - hostname: $hostname
    service: http://localhost:3000
  
  # Catch-all
  - service: http_status:404
"@

Set-Content -Path $configFile -Value $configContent -Force
Write-Host "✅ Configuration saved to: $configFile" -ForegroundColor Green

# Step 5: Route DNS
Write-Host "`nStep 5: Routing DNS..." -ForegroundColor Cyan
Write-Host "This will create a DNS record for: $hostname" -ForegroundColor Yellow

$routeChoice = Read-Host "Do you want to route DNS now? (Y/n)"
if ($routeChoice -ne "n" -and $routeChoice -ne "N") {
    try {
        & $cloudflared tunnel route dns $tunnelName $hostname 2>&1 | ForEach-Object { Write-Host $_ -ForegroundColor White }
        Write-Host "✅ DNS route configured" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  DNS routing may need manual configuration in Cloudflare dashboard" -ForegroundColor Yellow
        Write-Host "   Go to: https://dash.cloudflare.com -> DNS -> Add CNAME record" -ForegroundColor White
        Write-Host "   Name: $($hostname.Split('.')[0])" -ForegroundColor White
        Write-Host "   Target: $($tunnelName).cfargotunnel.com" -ForegroundColor White
    }
}

Write-Host "`n✅ Setup Complete!" -ForegroundColor Green
Write-Host "`nNext Steps:" -ForegroundColor Yellow
Write-Host "1. Start frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "2. Start tunnel: .\scripts\start-frontend-tunnel.ps1" -ForegroundColor White
Write-Host "`nYour frontend will be available at:" -ForegroundColor Cyan
Write-Host "  https://$hostname" -ForegroundColor Green
Write-Host "`nNote: Make sure your frontend is running on port 3000 before starting the tunnel!" -ForegroundColor Yellow

