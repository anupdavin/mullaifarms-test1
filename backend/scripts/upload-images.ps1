# Script to upload images/videos to the MullaiFarm backend
# Usage: .\scripts\upload-images.ps1

$backendUrl = "http://localhost:8080"
$uploadsDir = ".\uploads"

Write-Host "`nMullaiFarm Image Upload Script" -ForegroundColor Green
Write-Host "================================`n" -ForegroundColor Green

# Check if backend is running
Write-Host "Checking if backend is running..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "$backendUrl/api/health" -Method GET -TimeoutSec 3 -ErrorAction Stop
    Write-Host "Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "Backend is not running. Please start it first!" -ForegroundColor Red
    Write-Host "   Run: cd backend; mvn spring-boot:run" -ForegroundColor Yellow
    exit 1
}

# Get all image/video files
$files = Get-ChildItem -Path $uploadsDir -File | Where-Object { 
    $_.Extension -match '\.(jpg|jpeg|png|gif|mp4|mov|avi)$' 
}

if ($files.Count -eq 0) {
    Write-Host "No image/video files found in $uploadsDir" -ForegroundColor Red
    exit 1
}

Write-Host "`nFound $($files.Count) files to upload:`n" -ForegroundColor Cyan
$files | ForEach-Object { Write-Host "  - $($_.Name) ($([math]::Round($_.Length/1KB, 2)) KB)" -ForegroundColor White }

Write-Host "`nUploading files...`n" -ForegroundColor Cyan

$uploaded = 0
$failed = 0
$urls = @()

foreach ($file in $files) {
    try {
        Write-Host "Uploading: $($file.Name)..." -ForegroundColor Yellow -NoNewline
        
        $boundary = [System.Guid]::NewGuid().ToString()
        $fileBytes = [System.IO.File]::ReadAllBytes($file.FullName)
        $fileName = $file.Name
        
        $bodyLines = @(
            "--$boundary",
            "Content-Disposition: form-data; name=`"file`"; filename=`"$fileName`"",
            "Content-Type: application/octet-stream",
            "",
            [System.Text.Encoding]::GetEncoding('iso-8859-1').GetString($fileBytes),
            "--$boundary--"
        )
        
        $body = $bodyLines -join "`r`n"
        $bodyBytes = [System.Text.Encoding]::GetEncoding('iso-8859-1').GetBytes($body)
        
        $headers = @{
            "Content-Type" = "multipart/form-data; boundary=$boundary"
        }
        
        $response = Invoke-RestMethod -Uri "$backendUrl/api/files/upload" -Method POST -Headers $headers -Body $bodyBytes -ErrorAction Stop
        
        $url = $response.url
        $fullUrl = "$backendUrl$url"
        $urls += $fullUrl
        
        Write-Host " [OK]" -ForegroundColor Green
        Write-Host "   URL: $fullUrl" -ForegroundColor Gray
        
        $uploaded++
    } catch {
        Write-Host " [FAILED]" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        $failed++
    }
}

Write-Host "`nUpload Summary:" -ForegroundColor Cyan
Write-Host "  Uploaded: $uploaded" -ForegroundColor Green
Write-Host "  Failed: $failed" -ForegroundColor Red

if ($urls.Count -gt 0) {
    Write-Host "`nUploaded File URLs:" -ForegroundColor Cyan
    $urls | ForEach-Object { Write-Host "  $_" -ForegroundColor White }
    
    # Save URLs to file
    $urls | Out-File -FilePath ".\uploads\uploaded-urls.txt" -Encoding UTF8
    Write-Host "`nURLs saved to: .\uploads\uploaded-urls.txt" -ForegroundColor Green
}

Write-Host "`nDone!" -ForegroundColor Green
