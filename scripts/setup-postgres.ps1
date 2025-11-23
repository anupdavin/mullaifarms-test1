# PostgreSQL Setup Script for MullaiFarm
# Run this script to set up PostgreSQL database

Write-Host "Setting up PostgreSQL database for MullaiFarm..." -ForegroundColor Green

# Check if PostgreSQL is installed
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "PostgreSQL is not installed or not in PATH." -ForegroundColor Yellow
    Write-Host "Please install PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    Write-Host "Or use Docker: docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev_password_123 postgres:16" -ForegroundColor Yellow
    exit 1
}

# Database connection details
$dbName = "mullaifarm_db"
$dbUser = "postgres"
$dbPassword = "dev_password_123"
$dbHost = "localhost"
$dbPort = "5432"

Write-Host "Creating database: $dbName" -ForegroundColor Cyan

# Create database (requires password prompt)
$env:PGPASSWORD = $dbPassword
$createDbCommand = "CREATE DATABASE $dbName;"
psql -h $dbHost -p $dbPort -U $dbUser -d postgres -c $createDbCommand

if ($LASTEXITCODE -eq 0) {
    Write-Host "Database created successfully!" -ForegroundColor Green
    Write-Host "Connection string: jdbc:postgresql://$dbHost`:$dbPort/$dbName" -ForegroundColor Cyan
    Write-Host "Username: $dbUser" -ForegroundColor Cyan
    Write-Host "Password: $dbPassword" -ForegroundColor Cyan
} else {
    Write-Host "Database might already exist or there was an error." -ForegroundColor Yellow
}

