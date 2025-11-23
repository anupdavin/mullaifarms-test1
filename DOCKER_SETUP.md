# 🐳 Docker PostgreSQL Setup Guide

## Step 1: Install Docker Desktop

1. **Download Docker Desktop**
   - Visit: https://www.docker.com/products/docker-desktop/
   - Click "Download for Windows"
   - Run the installer

2. **Install Docker Desktop**
   - Follow the installation wizard
   - Restart your computer when prompted
   - Make sure Docker Desktop is running (check system tray)

3. **Verify Installation**
   ```powershell
   docker --version
   docker ps
   ```

## Step 2: Start PostgreSQL Container

Once Docker is installed, run:

```powershell
docker run -d --name mullaifarm-db -e POSTGRES_DB=mullaifarm_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=dev_password_123 -p 5432:5432 postgres:16-alpine
```

Or use the setup script:
```powershell
cd C:\Users\MeenaDavin\mullaifarm
.\scripts\setup-postgres-docker.ps1
```

## Step 3: Verify Container is Running

```powershell
docker ps
# Should show mullaifarm-db container
```

## Step 4: Restart Backend

The backend is already configured for PostgreSQL. Just restart it:

```powershell
cd backend
mvn spring-boot:run
```

Flyway will automatically:
- Create the database schema
- Run all migrations
- Set up all tables

## Step 5: Verify Database Connection

Check backend logs for:
- "Flyway migration" messages
- "Database connection successful"
- No connection errors

Test via GraphiQL:
- Visit: http://localhost:8080/graphiql
- Run: `query { health { status message } }`

## Useful Docker Commands

```powershell
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# Stop container
docker stop mullaifarm-db

# Start container
docker start mullaifarm-db

# View container logs
docker logs mullaifarm-db

# Remove container (if needed)
docker rm mullaifarm-db

# Connect to PostgreSQL inside container
docker exec -it mullaifarm-db psql -U postgres -d mullaifarm_db
```

## Troubleshooting

### Docker not starting?
- Make sure virtualization is enabled in BIOS
- Check Windows features: WSL 2 and Hyper-V
- Restart Docker Desktop

### Port 5432 already in use?
```powershell
# Find what's using port 5432
netstat -ano | findstr ":5432"

# Stop the process or use different port
```

### Container won't start?
```powershell
# Check logs
docker logs mullaifarm-db

# Remove and recreate
docker rm mullaifarm-db
docker run -d --name mullaifarm-db -e POSTGRES_DB=mullaifarm_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=dev_password_123 -p 5432:5432 postgres:16-alpine
```

