# Backend Startup Script
# This script starts the MullaiFarm backend server

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting MullaiFarm Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Change to backend directory
Set-Location $PSScriptRoot\backend
if (-not (Test-Path "pom.xml")) {
    Write-Host "ERROR: pom.xml not found. Are you in the correct directory?" -ForegroundColor Red
    exit 1
}

# Set Java environment
$JAVA_HOME_PATH = "C:\Program Files\Java\jdk-21.0.4"
if (-not (Test-Path $JAVA_HOME_PATH)) {
    Write-Host "ERROR: Java JDK not found at $JAVA_HOME_PATH" -ForegroundColor Red
    Write-Host "Please install Java 21 or update the path in this script." -ForegroundColor Yellow
    exit 1
}

$env:JAVA_HOME = $JAVA_HOME_PATH
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Write-Host "Java Home: $env:JAVA_HOME" -ForegroundColor Green
Write-Host "Java Version:" -ForegroundColor Green
java -version

Write-Host "`nMaven Version:" -ForegroundColor Green
mvn -version | Select-Object -First 1

# Check if port 8080 is available
$portInUse = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($portInUse) {
    Write-Host "`nWARNING: Port 8080 is already in use!" -ForegroundColor Yellow
    Write-Host "Process ID: $($portInUse.OwningProcess)" -ForegroundColor Yellow
    $response = Read-Host "Do you want to stop it and continue? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Stop-Process -Id $portInUse.OwningProcess -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        Write-Host "Process stopped. Continuing..." -ForegroundColor Green
    } else {
        Write-Host "Aborted." -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Starting Spring Boot application..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Backend will be available at: http://localhost:8080" -ForegroundColor Green
Write-Host "GraphQL endpoint: http://localhost:8080/graphql" -ForegroundColor Green
Write-Host "GraphiQL UI: http://localhost:8080/graphiql" -ForegroundColor Green
Write-Host "`nPress Ctrl+C to stop the server`n" -ForegroundColor Yellow

# Start the backend
try {
    mvn spring-boot:run
} catch {
    Write-Host "`nERROR: Failed to start backend" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
