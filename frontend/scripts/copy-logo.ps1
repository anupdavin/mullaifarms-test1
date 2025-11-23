# Script to copy logo file to frontend/public directory
param(
    [Parameter(Mandatory=$true)]
    [string]$LogoPath
)

$publicDir = Join-Path $PSScriptRoot "..\public"
$logoDest = Join-Path $publicDir "logo.png"

Write-Host "`n📋 Copying Logo File" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan

# Check if source file exists
if (-not (Test-Path $LogoPath)) {
    Write-Host "❌ Error: Logo file not found at: $LogoPath" -ForegroundColor Red
    exit 1
}

# Create public directory if it doesn't exist
if (-not (Test-Path $publicDir)) {
    New-Item -ItemType Directory -Path $publicDir | Out-Null
    Write-Host "✅ Created public directory" -ForegroundColor Green
}

# Get file extension
$extension = [System.IO.Path]::GetExtension($LogoPath).ToLower()

# Copy file
try {
    Copy-Item -Path $LogoPath -Destination $logoDest -Force
    Write-Host "✅ Logo copied successfully!" -ForegroundColor Green
    Write-Host "   Source: $LogoPath" -ForegroundColor Gray
    Write-Host "   Destination: $logoDest" -ForegroundColor Gray
    
    # If it's not a PNG, suggest converting
    if ($extension -ne ".png") {
        Write-Host "`n💡 Note: File copied as logo.png" -ForegroundColor Yellow
        Write-Host "   Consider converting to PNG for best browser compatibility" -ForegroundColor Gray
    }
    
    Write-Host "`n🎉 Logo is now ready to use!" -ForegroundColor Green
    Write-Host "   Refresh your browser to see the new logo" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Error copying logo: $_" -ForegroundColor Red
    exit 1
}

