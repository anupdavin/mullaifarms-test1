# PostgreSQL Installation Guide for MullaiFarm
# This script provides instructions for installing PostgreSQL

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Setup for MullaiFarm" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Option 1: Install PostgreSQL Locally" -ForegroundColor Yellow
Write-Host "1. Download PostgreSQL 16 from: https://www.postgresql.org/download/windows/" -ForegroundColor White
Write-Host "2. Run the installer" -ForegroundColor White
Write-Host "3. Remember the password you set for 'postgres' user" -ForegroundColor White
Write-Host "4. Update backend/src/main/resources/application.properties with your password" -ForegroundColor White
Write-Host ""

Write-Host "Option 2: Use Docker (if installed)" -ForegroundColor Yellow
Write-Host "Run: docker run -d --name mullaifarm-db -e POSTGRES_DB=mullaifarm_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=dev_password_123 -p 5432:5432 postgres:16-alpine" -ForegroundColor White
Write-Host ""

Write-Host "Option 3: Use H2 In-Memory Database (Development Only)" -ForegroundColor Yellow
Write-Host "The application can run with H2 database for development." -ForegroundColor White
Write-Host "Update application.properties to use H2 instead of PostgreSQL." -ForegroundColor White
Write-Host ""

Write-Host "Current Configuration:" -ForegroundColor Cyan
Write-Host "- Database: PostgreSQL" -ForegroundColor White
Write-Host "- Host: localhost" -ForegroundColor White
Write-Host "- Port: 5432" -ForegroundColor White
Write-Host "- Database Name: mullaifarm_db" -ForegroundColor White
Write-Host "- Username: postgres" -ForegroundColor White
Write-Host "- Password: dev_password_123" -ForegroundColor White

