# Fix Missing Password Reset Columns Script
# This script adds the missing password_reset_token columns to the users table

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Fixing Missing Password Reset Columns" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Database connection details
$dbName = "mullaifarm_db"
$dbUser = "postgres"
$dbPassword = "dev_password_123"
$dbHost = "localhost"
$dbPort = "5432"

# Check if psql is available
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    # Try common PostgreSQL installation paths
    $commonPaths = @(
        "C:\Program Files\PostgreSQL\18\bin\psql.exe",
        "C:\Program Files\PostgreSQL\17\bin\psql.exe",
        "C:\Program Files\PostgreSQL\16\bin\psql.exe",
        "C:\Program Files\PostgreSQL\15\bin\psql.exe"
    )
    $foundPath = $null
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $foundPath = $path
            break
        }
    }
    if ($foundPath) {
        $psqlPath = $foundPath
        Write-Host "Found psql at: $foundPath" -ForegroundColor Green
    } else {
        Write-Host "ERROR: psql command not found." -ForegroundColor Red
        Write-Host "Please ensure PostgreSQL is installed and psql is in your PATH." -ForegroundColor Yellow
        Write-Host "`nAlternative: You can run the SQL manually using pgAdmin or DBeaver:" -ForegroundColor Yellow
        Write-Host "File: backend\scripts\fix-password-reset-columns.sql" -ForegroundColor Cyan
        exit 1
    }
} else {
    $psqlPath = $psqlPath.Source
}

# SQL commands to fix the issue
$sqlCommands = @"
-- Add password reset fields to users table (if they don't exist)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS password_reset_token_expiry TIMESTAMP;

-- Create index on password_reset_token for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_password_reset_token ON users(password_reset_token) WHERE password_reset_token IS NOT NULL;

-- Verify the columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('password_reset_token', 'password_reset_token_expiry');
"@

Write-Host "Connecting to database: $dbName" -ForegroundColor Cyan
Write-Host "Host: $dbHost`:$dbPort" -ForegroundColor Cyan
Write-Host "User: $dbUser" -ForegroundColor Cyan

# Set password environment variable for psql
$env:PGPASSWORD = $dbPassword

try {
    # Run the SQL commands
    $sqlCommands | & $psqlPath -h $dbHost -p $dbPort -U $dbUser -d $dbName
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n========================================" -ForegroundColor Green
        Write-Host "✅ Successfully added password reset columns!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "`nYou can now restart your backend application." -ForegroundColor Cyan
    } else {
        Write-Host "`nERROR: Failed to execute SQL commands" -ForegroundColor Red
        Write-Host "Exit code: $LASTEXITCODE" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "`nERROR: Failed to connect to database" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "`nPlease check:" -ForegroundColor Yellow
    Write-Host "1. PostgreSQL is running" -ForegroundColor Yellow
    Write-Host "2. Database '$dbName' exists" -ForegroundColor Yellow
    Write-Host "3. Connection credentials are correct" -ForegroundColor Yellow
    Write-Host "`nYou can also run the SQL manually using pgAdmin or DBeaver:" -ForegroundColor Yellow
    Write-Host "File: backend\scripts\fix-password-reset-columns.sql" -ForegroundColor Cyan
    exit 1
} finally {
    # Clear password from environment
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
}

