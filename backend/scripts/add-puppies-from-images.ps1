# Script to add puppies using uploaded images
# This requires GraphQL mutations and authentication

param(
    [string]$AdminEmail = "admin@mullaifarm.com",
    [string]$AdminPassword = "admin123"
)

$backendUrl = "http://localhost:8080"
$graphqlUrl = "$backendUrl/graphql"

Write-Host "`n🐕 MullaiFarm Puppy Creation Script" -ForegroundColor Green
Write-Host "===================================`n" -ForegroundColor Green

# Step 1: Login as admin
Write-Host "🔐 Logging in as admin..." -ForegroundColor Cyan
$loginMutation = @"
mutation {
  login(input: {
    email: "$AdminEmail"
    password: "$AdminPassword"
  }) {
    token
    user {
      id
      email
      role
    }
  }
}
"@

try {
    $loginResponse = Invoke-RestMethod -Uri $graphqlUrl -Method POST -ContentType "application/json" -Body (@{ query = $loginMutation } | ConvertTo-Json)
    $token = $loginResponse.data.login.token
    Write-Host "✅ Login successful!" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Get uploaded image URLs
$urlsFile = ".\uploads\uploaded-urls.txt"
if (-not (Test-Path $urlsFile)) {
    Write-Host "❌ Uploaded URLs file not found. Please run upload-images.ps1 first." -ForegroundColor Red
    exit 1
}

$imageUrls = Get-Content $urlsFile | Where-Object { $_ -match 'http' }

Write-Host "`n📋 Found $($imageUrls.Count) image URLs`n" -ForegroundColor Cyan

# Step 3: Create puppies
$breeds = @("Golden Retriever", "Labrador", "German Shepherd", "Beagle", "Dachshund", "Poodle", "Bulldog", "Husky")
$names = @("Max", "Bella", "Charlie", "Luna", "Cooper", "Daisy", "Rocky", "Molly", "Buddy", "Lucy")

$created = 0
foreach ($imageUrl in $imageUrls) {
    $breed = $breeds | Get-Random
    $name = $names | Get-Random
    $age = Get-Random -Minimum 2 -Maximum 12
    $price = Get-Random -Minimum 500 -Maximum 2000
    
    $createMutation = @"
mutation {
  createPuppy(input: {
    name: "$name"
    breed: "$breed"
    age: $age
    price: $price
    description: "Beautiful $breed puppy, $age months old. Healthy, vaccinated, and ready for a loving home!"
    imageUrl: "$imageUrl"
    available: true
  }) {
    id
    name
    breed
    imageUrl
  }
}
"@
    
    try {
        Write-Host "Creating puppy: $name ($breed)..." -ForegroundColor Yellow -NoNewline
        
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        $response = Invoke-RestMethod -Uri $graphqlUrl -Method POST -Headers $headers -Body (@{ query = $createMutation } | ConvertTo-Json)
        
        Write-Host " ✅" -ForegroundColor Green
        $created++
    } catch {
        Write-Host " ❌" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n📊 Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Created: $created puppies" -ForegroundColor Green
Write-Host "`n✅ Done! Check http://localhost:3000 to see your puppies!" -ForegroundColor Green

