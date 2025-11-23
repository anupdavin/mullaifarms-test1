# Script to create optimized favicon sizes from logo.png
# Uses ImageMagick if available, otherwise provides manual instructions

param(
    [Parameter(Mandatory=$false)]
    [string]$SourceLogo = "C:\Users\MeenaDavin\mullaifarm\frontend\public\logo.png",
    [Parameter(Mandatory=$false)]
    [switch]$UseOnlineGenerator
)

$publicDir = "C:\Users\MeenaDavin\mullaifarm\frontend\public"
$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "Favicon Generator" -ForegroundColor Cyan
Write-Host "==================" -ForegroundColor Cyan

# Check if source logo exists
if (-not (Test-Path $SourceLogo)) {
    Write-Host "ERROR: Source logo not found: $SourceLogo" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Source logo found: $SourceLogo" -ForegroundColor Green
$logoSize = (Get-Item $SourceLogo).Length / 1MB
Write-Host "Size: $([math]::Round($logoSize, 2)) MB" -ForegroundColor Gray

# Check for ImageMagick
$magickCmd = Get-Command magick -ErrorAction SilentlyContinue

if ($magickCmd -and -not $UseOnlineGenerator) {
    Write-Host ""
    Write-Host "ImageMagick found - Creating favicons..." -ForegroundColor Green
    
    try {
        # Create favicon sizes
        $sizes = @(
            @{Name="favicon-16x16.png"; Size=16},
            @{Name="favicon-32x32.png"; Size=32},
            @{Name="apple-touch-icon.png"; Size=180},
            @{Name="android-chrome-192x192.png"; Size=192},
            @{Name="android-chrome-512x512.png"; Size=512}
        )
        
        foreach ($favicon in $sizes) {
            $outputPath = Join-Path $publicDir $favicon.Name
            Write-Host "Creating $($favicon.Name) ($($favicon.Size)x$($favicon.Size))..." -ForegroundColor Yellow
            
            & magick $SourceLogo -resize "${favicon.Size}x${favicon.Size}" -quality 90 $outputPath
            
            if (Test-Path $outputPath) {
                $fileSize = (Get-Item $outputPath).Length / 1KB
                Write-Host "Created ($([math]::Round($fileSize, 2)) KB)" -ForegroundColor Green
            }
        }
        
        # Optimize main logo for header
        Write-Host ""
        Write-Host "Optimizing logo.png for header..." -ForegroundColor Yellow
        $optimizedLogo = Join-Path $publicDir "logo-optimized.png"
        & magick $SourceLogo -resize "x300" -quality 85 $optimizedLogo
        
        if (Test-Path $optimizedLogo) {
            $optimizedSize = (Get-Item $optimizedLogo).Length / 1KB
            Write-Host "Created optimized logo ($([math]::Round($optimizedSize, 2)) KB)" -ForegroundColor Green
            Write-Host ""
            Write-Host "Replace logo.png with logo-optimized.png if satisfied" -ForegroundColor Cyan
        }
        
        Write-Host ""
        Write-Host "All favicons created successfully!" -ForegroundColor Green
        
    } catch {
        Write-Host ""
        Write-Host "Error creating favicons: $_" -ForegroundColor Red
        Write-Host ""
        Write-Host "Falling back to online generator..." -ForegroundColor Yellow
        $UseOnlineGenerator = $true
    }
}

if ($UseOnlineGenerator -or -not $magickCmd) {
    Write-Host ""
    Write-Host "Manual Favicon Generation Guide" -ForegroundColor Yellow
    Write-Host "===================================" -ForegroundColor Yellow
    
    Write-Host ""
    Write-Host "Option 1: Use RealFaviconGenerator (Recommended)" -ForegroundColor Cyan
    Write-Host "  1. Go to: https://realfavicongenerator.net/" -ForegroundColor White
    Write-Host "  2. Upload: $SourceLogo" -ForegroundColor White
    Write-Host "  3. Configure settings (optional)" -ForegroundColor White
    Write-Host "  4. Generate and download favicon package" -ForegroundColor White
    Write-Host "  5. Extract files to: $publicDir" -ForegroundColor White
    
    Write-Host ""
    Write-Host "Option 2: Manual Creation" -ForegroundColor Cyan
    Write-Host "  Use an image editor to create these sizes:" -ForegroundColor White
    Write-Host "    - favicon-16x16.png (16x16px)" -ForegroundColor Gray
    Write-Host "    - favicon-32x32.png (32x32px)" -ForegroundColor Gray
    Write-Host "    - apple-touch-icon.png (180x180px)" -ForegroundColor Gray
    Write-Host "    - android-chrome-192x192.png (192x192px)" -ForegroundColor Gray
    Write-Host "    - android-chrome-512x512.png (512x512px)" -ForegroundColor Gray
    Write-Host "    - logo.png (optimize to 200-300px height, less than 500KB)" -ForegroundColor Gray
    
    Write-Host ""
    Write-Host "Online Tools:" -ForegroundColor Cyan
    Write-Host "  - https://realfavicongenerator.net/ (auto-generate all)" -ForegroundColor White
    Write-Host "  - https://tinypng.com/ (compress PNG)" -ForegroundColor White
    Write-Host "  - https://squoosh.app/ (optimize images)" -ForegroundColor White
    Write-Host "  - https://www.iloveimg.com/resize-image (resize)" -ForegroundColor White
}

Write-Host ""
Write-Host "HTML and Header are already configured!" -ForegroundColor Green
Write-Host "Once favicons are created, refresh browser: Ctrl+F5" -ForegroundColor Cyan
