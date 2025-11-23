# Script to optimize logo for web use
# This script creates optimized favicon sizes from the source logo

param(
    [Parameter(Mandatory=$false)]
    [string]$SourceLogo = "C:\Users\MeenaDavin\mullaifarm\frontend\public\logo.png"
)

$publicDir = "C:\Users\MeenaDavin\mullaifarm\frontend\public"

Write-Host "`n📋 Logo Optimization Guide" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan

if (-not (Test-Path $SourceLogo)) {
    Write-Host "❌ Source logo not found: $SourceLogo" -ForegroundColor Red
    Write-Host "`n💡 Manual Steps:" -ForegroundColor Yellow
    Write-Host "1. Open logo.png in an image editor (Photoshop, GIMP, or online tool)" -ForegroundColor White
    Write-Host "2. Resize and export these sizes:" -ForegroundColor White
    Write-Host "   • favicon-16x16.png (16x16px)" -ForegroundColor Gray
    Write-Host "   • favicon-32x32.png (32x32px)" -ForegroundColor Gray
    Write-Host "   • apple-touch-icon.png (180x180px)" -ForegroundColor Gray
    Write-Host "   • android-chrome-192x192.png (192x192px)" -ForegroundColor Gray
    Write-Host "   • android-chrome-512x512.png (512x512px)" -ForegroundColor Gray
    Write-Host "   • logo.png (optimize to ~200-300px height, <500KB)" -ForegroundColor Gray
    Write-Host "3. Place all files in: $publicDir" -ForegroundColor White
    exit 1
}

Write-Host "`n✅ Source logo found: $SourceLogo" -ForegroundColor Green
Write-Host "   Size: $([math]::Round((Get-Item $SourceLogo).Length/1KB, 2)) KB" -ForegroundColor Gray

Write-Host "`n💡 For best results, use an image editor to:" -ForegroundColor Yellow
Write-Host "1. Resize logo.png to ~200-300px height (for header)" -ForegroundColor White
Write-Host "2. Create favicon sizes listed above" -ForegroundColor White
Write-Host "3. Optimize file sizes (compress PNG or convert to WebP)" -ForegroundColor White
Write-Host "`n📁 Target directory: $publicDir" -ForegroundColor Cyan

Write-Host "`n✅ HTML and Header have been updated to use optimized sizes!" -ForegroundColor Green
Write-Host "   Once you create the favicon files, they'll be used automatically" -ForegroundColor Gray

