# Fix Bella's Video URL
# This script clears Bella's invalid video URL so you can upload a new one

Write-Host "Fixing Bella's video URL..." -ForegroundColor Cyan

# First, get Bella's ID
$getBellaQuery = @"
{
  \"query\": \"{ puppies { id name videoUrl } }\"
}
"@

Write-Host "Fetching Bella's data..." -ForegroundColor Yellow
$response = Invoke-RestMethod -Uri "http://localhost:8080/graphql" -Method POST -ContentType "application/json" -Body $getBellaQuery

$bella = $response.data.puppies | Where-Object { $_.name -eq "Bella" }

if ($bella) {
    Write-Host "Found Bella (ID: $($bella.id))" -ForegroundColor Green
    Write-Host "Current video URL: $($bella.videoUrl)" -ForegroundColor Yellow
    
    # Update Bella to clear the video URL
    $updateMutation = @"
{
  \"query\": \"mutation { updatePuppy(id: \`"$($bella.id)\`", input: { name: \`"Bella\`", breed: \`"Labrador Retriever\`", age: 3, price: 1500, description: \`"Beautiful Labrador Retriever puppy named Bella, 3 months old. Healthy, vaccinated, and ready for a loving home!\`", videoUrl: \`"\`", available: true }) { id name videoUrl } }\"
}
"@
    
    Write-Host "`nClearing invalid video URL..." -ForegroundColor Yellow
    $updateResponse = Invoke-RestMethod -Uri "http://localhost:8080/graphql" -Method POST -ContentType "application/json" -Body $updateMutation -Headers @{ Authorization = "Bearer $(Get-Content -Path '.token' -ErrorAction SilentlyContinue)" }
    
    Write-Host "✅ Bella's video URL has been cleared!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. Go to http://localhost:3000/admin" -ForegroundColor White
    Write-Host "2. Find Bella in the puppy list" -ForegroundColor White
    Write-Host "3. Click Edit and upload a new video" -ForegroundColor White
    Write-Host "4. The video will be stored in R2 and should play correctly" -ForegroundColor White
} else {
    Write-Host "❌ Bella not found in database" -ForegroundColor Red
}
