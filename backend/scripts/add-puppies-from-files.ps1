# Script to add puppies to database using uploaded images/videos
# Usage: .\scripts\add-puppies-from-files.ps1

$backendUrl = "http://localhost:8080"
$graphqlUrl = "$backendUrl/graphql"
$uploadsDir = ".\uploads"

Write-Host "`nMullaiFarm Puppy Creation Script" -ForegroundColor Green
Write-Host "==================================`n" -ForegroundColor Green

# Admin credentials (update if different)
$adminEmail = "admin@mullaifarm.com"
$adminPassword = "admin123"

# Step 1: Login as admin
Write-Host "Logging in as admin..." -ForegroundColor Cyan
$loginMutation = @"
mutation {
  login(input: {
    email: "$adminEmail"
    password: "$adminPassword"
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
    $loginBody = @{ query = $loginMutation } | ConvertTo-Json
    $loginResponse = Invoke-RestMethod -Uri $graphqlUrl -Method POST -ContentType "application/json" -Body $loginBody -ErrorAction Stop
    
    if ($loginResponse.data -and $loginResponse.data.login -and $loginResponse.data.login.token) {
        $token = $loginResponse.data.login.token
        Write-Host "Login successful!" -ForegroundColor Green
        Write-Host "User: $($loginResponse.data.login.user.email) ($($loginResponse.data.login.user.role))" -ForegroundColor Gray
        
        # Check if user is admin, if not, warn
        if ($loginResponse.data.login.user.role -ne "ADMIN") {
            Write-Host "WARNING: User is not ADMIN. Puppy creation may fail." -ForegroundColor Yellow
            Write-Host "You may need to update the user role in database to ADMIN" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Login failed: Invalid response structure" -ForegroundColor Red
        Write-Host "Response: $($loginResponse | ConvertTo-Json -Depth 5)" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Yellow
    }
    Write-Host "`nTrying to register admin first..." -ForegroundColor Yellow
    
    # Try to register admin
    $registerMutation = @"
mutation {
  register(input: {
    email: "$adminEmail"
    password: "$adminPassword"
    name: "Admin User"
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
        $registerBody = @{ query = $registerMutation } | ConvertTo-Json
        $registerResponse = Invoke-RestMethod -Uri $graphqlUrl -Method POST -ContentType "application/json" -Body $registerBody -ErrorAction Stop
        $token = $registerResponse.data.register.token
        Write-Host "Admin registered and logged in!" -ForegroundColor Green
    } catch {
        Write-Host "Registration also failed. Please check backend logs." -ForegroundColor Red
        exit 1
    }
}

# Step 2: Get image and video files
$imageFiles = Get-ChildItem -Path $uploadsDir -File | Where-Object { 
    $_.Extension -match '\.(jpg|jpeg|png|gif)$' 
}

$videoFiles = Get-ChildItem -Path $uploadsDir -File | Where-Object { 
    $_.Extension -match '\.(mp4|mov|avi)$' 
}

Write-Host "`nFound $($imageFiles.Count) images and $($videoFiles.Count) videos`n" -ForegroundColor Cyan

if ($imageFiles.Count -eq 0) {
    Write-Host "No image files found. Exiting." -ForegroundColor Red
    exit 1
}

# Step 3: Breed and name data
$breeds = @("Golden Retriever", "Labrador Retriever", "German Shepherd", "Beagle", "Dachshund", "Poodle", "Bulldog", "Husky", "Cocker Spaniel", "Rottweiler")
$maleNames = @("Max", "Charlie", "Buddy", "Rocky", "Cooper", "Bear", "Duke", "Jack", "Toby", "Jake")
$femaleNames = @("Bella", "Luna", "Daisy", "Lucy", "Molly", "Lola", "Sadie", "Maggie", "Stella", "Zoe")

# Step 4: Create puppies
$created = 0
$failed = 0
$puppyIndex = 0

foreach ($imageFile in $imageFiles) {
    $puppyIndex++
    
    # Get corresponding video if available
    $videoFile = $null
    if ($videoFiles.Count -gt 0) {
        $videoIndex = ($puppyIndex - 1) % $videoFiles.Count
        $videoFile = $videoFiles[$videoIndex]
    }
    
    # Generate puppy data
    $breed = $breeds | Get-Random
    $isMale = (Get-Random -Minimum 0 -Maximum 2) -eq 0
    $name = if ($isMale) { $maleNames | Get-Random } else { $femaleNames | Get-Random }
    $age = Get-Random -Minimum 2 -Maximum 12
    $price = Get-Random -Minimum 800 -Maximum 2500
    
    # Create image URL
    $imageUrl = "$backendUrl/uploads/$($imageFile.Name)"
    $videoUrl = if ($videoFile) { "$backendUrl/uploads/$($videoFile.Name)" } else { $null }
    
    # Create description
    $description = "Beautiful $breed puppy named $name, $age months old. Healthy, vaccinated, and ready for a loving home! This adorable puppy has been well-cared for and is looking for a forever family."
    
    # Build mutation
    $mutationFields = @"
    name: "$name"
    breed: "$breed"
    age: $age
    price: $price
    description: "$description"
    imageUrl: "$imageUrl"
    available: true
"@

    if ($videoUrl) {
        $mutationFields += "`n    videoUrl: `"$videoUrl`""
    }
    
    $createMutation = @"
mutation {
  createPuppy(input: {
$mutationFields
  }) {
    id
    name
    breed
    age
    price
    imageUrl
    videoUrl
    available
  }
}
"@
    
    try {
        Write-Host "Creating puppy ${puppyIndex}: ${name} (${breed})..." -ForegroundColor Yellow -NoNewline
        
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        $mutationBody = @{ query = $createMutation } | ConvertTo-Json -Depth 10
        $response = Invoke-RestMethod -Uri $graphqlUrl -Method POST -Headers $headers -Body $mutationBody -ErrorAction Stop
        
        if ($response.data.createPuppy) {
            $puppy = $response.data.createPuppy
            Write-Host " [OK]" -ForegroundColor Green
            Write-Host "   ID: $($puppy.id), Name: $($puppy.name), Breed: $($puppy.breed)" -ForegroundColor Gray
            if ($puppy.videoUrl) {
                Write-Host "   Video: Yes" -ForegroundColor Gray
            }
            $created++
        } else {
            Write-Host " [FAILED - No data]" -ForegroundColor Red
            $failed++
        }
    } catch {
        Write-Host " [FAILED]" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            try {
                $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
                $responseBody = $reader.ReadToEnd()
                Write-Host "   Response: $responseBody" -ForegroundColor Yellow
            } catch {
                # Ignore stream read errors
            }
        }
        $failed++
    }
}

Write-Host "`nSummary:" -ForegroundColor Cyan
Write-Host "  Created: $created puppies" -ForegroundColor Green
Write-Host "  Failed: $failed" -ForegroundColor Red

if ($created -gt 0) {
    Write-Host "`nView your puppies at: http://localhost:3000" -ForegroundColor Green
    Write-Host "Admin dashboard: http://localhost:3000/admin" -ForegroundColor Cyan
}

Write-Host "`nDone!" -ForegroundColor Green

