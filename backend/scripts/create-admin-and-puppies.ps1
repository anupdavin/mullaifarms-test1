# Complete script to create admin user and add puppies
$backendUrl = "http://localhost:8080"
$graphqlUrl = "$backendUrl/graphql"

Write-Host "`nMullaiFarm - Complete Setup Script" -ForegroundColor Green
Write-Host "==================================`n" -ForegroundColor Green

# Step 1: Create admin user (if doesn't exist)
Write-Host "Step 1: Creating admin user..." -ForegroundColor Cyan
$adminEmail = "admin@test.com"
$adminPassword = "admin123"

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
    
    if ($registerResponse.data -and $registerResponse.data.register) {
        $token = $registerResponse.data.register.token
        Write-Host "Admin user created and logged in!" -ForegroundColor Green
    } else {
        # User exists, try login
        Write-Host "User exists, trying login..." -ForegroundColor Yellow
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
        $loginBody = @{ query = $loginMutation } | ConvertTo-Json
        $loginResponse = Invoke-RestMethod -Uri $graphqlUrl -Method POST -ContentType "application/json" -Body $loginBody -ErrorAction Stop
        $token = $loginResponse.data.login.token
        Write-Host "Login successful!" -ForegroundColor Green
    }
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Update user to ADMIN role (via SQL - you'll need to do this manually or via database)
Write-Host "`nStep 2: Note - User role needs to be set to ADMIN in database" -ForegroundColor Yellow
Write-Host "Run this SQL: UPDATE users SET role = 'ADMIN' WHERE email = '$adminEmail';" -ForegroundColor Cyan

# Step 3: Get image files
$imageFiles = Get-ChildItem -Path ".\uploads" -File | Where-Object { 
    $_.Extension -match '\.(jpg|jpeg|png|gif)$' 
}

$videoFiles = Get-ChildItem -Path ".\uploads" -File | Where-Object { 
    $_.Extension -match '\.(mp4|mov|avi)$' 
}

Write-Host "`nStep 3: Found $($imageFiles.Count) images and $($videoFiles.Count) videos" -ForegroundColor Cyan

if ($imageFiles.Count -eq 0) {
    Write-Host "No images found!" -ForegroundColor Red
    exit 1
}

# Step 4: Create puppies
$breeds = @("Golden Retriever", "Labrador Retriever", "German Shepherd", "Beagle", "Dachshund", "Poodle", "Bulldog", "Husky")
$maleNames = @("Max", "Charlie", "Buddy", "Rocky", "Cooper", "Bear", "Duke", "Jack")
$femaleNames = @("Bella", "Luna", "Daisy", "Lucy", "Molly", "Lola", "Sadie", "Maggie")

$created = 0
$puppyIndex = 0

foreach ($imageFile in $imageFiles) {
    $puppyIndex++
    
    $videoFile = $null
    if ($videoFiles.Count -gt 0) {
        $videoIndex = ($puppyIndex - 1) % $videoFiles.Count
        $videoFile = $videoFiles[$videoIndex]
    }
    
    $breed = $breeds | Get-Random
    $isMale = (Get-Random -Minimum 0 -Maximum 2) -eq 0
    $name = if ($isMale) { $maleNames | Get-Random } else { $femaleNames | Get-Random }
    $age = Get-Random -Minimum 2 -Maximum 12
    $price = Get-Random -Minimum 800 -Maximum 2500
    
    $imageUrl = "$backendUrl/uploads/$($imageFile.Name)"
    $videoUrl = if ($videoFile) { "$backendUrl/uploads/$($videoFile.Name)" } else { $null }
    $description = "Beautiful $breed puppy named $name, $age months old. Healthy, vaccinated, and ready for a loving home! This adorable puppy has been well-cared for and is looking for a forever family."
    
    $mutationFields = "name: `"$name`", breed: `"$breed`", age: $age, price: $price, description: `"$description`", imageUrl: `"$imageUrl`", available: true"
    if ($videoUrl) {
        $mutationFields += ", videoUrl: `"$videoUrl`""
    }
    
    $createMutation = "mutation { createPuppy(input: { $mutationFields }) { id name breed imageUrl } }"
    
    try {
        Write-Host "Creating puppy ${puppyIndex}: ${name} (${breed})..." -ForegroundColor Yellow -NoNewline
        
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        $mutationBody = @{ query = $createMutation } | ConvertTo-Json -Depth 10
        $response = Invoke-RestMethod -Uri $graphqlUrl -Method POST -Headers $headers -Body $mutationBody -ErrorAction Stop
        
        if ($response.data -and $response.data.createPuppy) {
            Write-Host " [OK]" -ForegroundColor Green
            $created++
        } else {
            Write-Host " [FAILED]" -ForegroundColor Red
            Write-Host "Response: $($response | ConvertTo-Json -Depth 5)" -ForegroundColor Yellow
        }
    } catch {
        Write-Host " [FAILED]" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`nSummary: Created $created puppies" -ForegroundColor Cyan
Write-Host "View at: http://localhost:3000" -ForegroundColor Green

