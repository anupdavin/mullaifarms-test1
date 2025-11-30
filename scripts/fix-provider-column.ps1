# Quick fix script to add missing provider column to users table
# This applies the V9 migration manually

Write-Host "Applying V9 migration to add provider columns..." -ForegroundColor Green

# Database connection details
$dbName = "mullaifarm_db"
$dbUser = "postgres"
$dbPassword = "dev_password_123"
$dbHost = "localhost"
$dbPort = "5432"

# Set password for psql
$env:PGPASSWORD = $dbPassword

# SQL commands to execute
$sqlCommands = @"
-- Make password nullable (OAuth users don't have passwords)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- Add OAuth provider fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(255);

-- Create unique index for provider + provider_id combination
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_provider_provider_id 
ON users(provider, provider_id) 
WHERE provider IS NOT NULL AND provider_id IS NOT NULL;

-- Add index for email lookups (already exists but ensure it's there)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
"@

# Write SQL to temp file
$tempFile = [System.IO.Path]::GetTempFileName() + ".sql"
$sqlCommands | Out-File -FilePath $tempFile -Encoding UTF8

Write-Host "Executing SQL commands..." -ForegroundColor Cyan

# Execute SQL
try {
    $psqlPath = Get-Command psql -ErrorAction SilentlyContinue
    if ($psqlPath) {
        psql -h $dbHost -p $dbPort -U $dbUser -d $dbName -f $tempFile
    } else {
        # Try common PostgreSQL installation paths
        $possiblePaths = @(
            "C:\Program Files\PostgreSQL\18\bin\psql.exe",
            "C:\Program Files\PostgreSQL\17\bin\psql.exe",
            "C:\Program Files\PostgreSQL\16\bin\psql.exe",
            "C:\Program Files\PostgreSQL\15\bin\psql.exe"
        )
        
        $found = $false
        foreach ($path in $possiblePaths) {
            if (Test-Path $path) {
                & $path -h $dbHost -p $dbPort -U $dbUser -d $dbName -f $tempFile
                $found = $true
                break
            }
        }
        
        if (-not $found) {
            Write-Host "PostgreSQL psql not found. Please run the SQL manually:" -ForegroundColor Yellow
            Write-Host $sqlCommands -ForegroundColor Yellow
            Write-Host "`nOr connect via pgAdmin/DBeaver and run the SQL above." -ForegroundColor Yellow
        }
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migration applied successfully!" -ForegroundColor Green
        Write-Host "The provider and provider_id columns have been added to the users table." -ForegroundColor Green
    } else {
        Write-Host "⚠️  Migration may have partially applied. Check the output above." -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error executing migration: $_" -ForegroundColor Red
    Write-Host "Please run the SQL manually using pgAdmin, DBeaver, or psql:" -ForegroundColor Yellow
    Write-Host $sqlCommands -ForegroundColor Yellow
} finally {
    # Clean up temp file
    if (Test-Path $tempFile) {
        Remove-Item $tempFile -ErrorAction SilentlyContinue
    }
}

