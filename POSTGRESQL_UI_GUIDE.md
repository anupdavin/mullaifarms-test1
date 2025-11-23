# 🖥️ PostgreSQL UI Access Guide

## Option 1: pgAdmin 4 (Included with PostgreSQL)

### Opening pgAdmin 4

**Method 1: From Start Menu**
1. Press `Windows Key`
2. Type "pgAdmin"
3. Click on "pgAdmin 4"

**Method 2: Direct Path**
```powershell
# Usually located at:
C:\Program Files\PostgreSQL\18\pgAdmin 4\bin\pgAdmin4.exe
```

**Method 3: Run from PowerShell**
```powershell
Start-Process "C:\Program Files\PostgreSQL\18\pgAdmin 4\bin\pgAdmin4.exe"
```

### First Time Setup

1. **Set Master Password**
   - When you first open pgAdmin, it will ask you to set a master password
   - This password protects your saved server connections
   - Remember this password!

2. **Connect to Local Server**
   - pgAdmin should automatically detect your local PostgreSQL server
   - Look for "Servers" in the left panel
   - Expand "Servers" → "PostgreSQL 18"
   - Enter the password you set during PostgreSQL installation (default: `dev_password_123`)

### Using pgAdmin

1. **Navigate to Database**
   - Expand: Servers → PostgreSQL 18 → Databases → mullaifarm_db

2. **View Tables**
   - Expand: mullaifarm_db → Schemas → public → Tables
   - You'll see: users, tenants, puppies, inquiries

3. **Run Queries**
   - Right-click on `mullaifarm_db` → Query Tool
   - Type SQL queries and click Execute (F5)

## Option 2: DBeaver (Free, Cross-platform)

### Download and Install
1. Download from: https://dbeaver.io/download/
2. Install DBeaver Community Edition (free)
3. Open Dbeaver

### Connect to PostgreSQL

1. **Create New Connection**
   - Click "New Database Connection" icon
   - Select "PostgreSQL"
   - Click "Next"

2. **Connection Settings**
   - Host: `localhost`
   - Port: `5432`
   - Database: `mullaifarm_db`
   - Username: `postgres`
   - Password: `dev_password_123` (or your password)
   - Click "Test Connection"
   - Click "Finish"

## Option 3: DataGrip (JetBrains - Paid)

If you have IntelliJ IDEA Ultimate or DataGrip:
1. Open DataGrip
2. Click "+" → Data Source → PostgreSQL
3. Enter connection details:
   - Host: `localhost`
   - Port: `5432`
   - Database: `mullaifarm_db`
   - User: `postgres`
   - Password: `dev_password_123`

## Option 4: VS Code Extension

### PostgreSQL Extension for VS Code

1. **Install Extension**
   - Open VS Code
   - Go to Extensions (Ctrl+Shift+X)
   - Search for "PostgreSQL" by Chris Kolkman
   - Install

2. **Connect**
   - Click PostgreSQL icon in sidebar
   - Click "+" to add connection
   - Enter:
     - Host: `localhost`
     - Port: `5432`
     - Database: `mullaifarm_db`
     - Username: `postgres`
     - Password: `dev_password_123`

## Option 5: Command Line (psql)

### Quick Access
```powershell
# Connect to database
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -U postgres -d mullaifarm_db

# Or add to PATH and use:
psql -h localhost -U postgres -d mullaifarm_db
```

### Useful psql Commands
```sql
-- List all tables
\dt

-- Describe a table
\d users

-- List all databases
\l

-- Switch database
\c mullaifarm_db

-- Run SQL file
\i path/to/file.sql

-- Exit
\q
```

## Quick Connection Info

**For All UI Tools:**
- **Host:** `localhost` or `127.0.0.1`
- **Port:** `5432`
- **Database:** `mullaifarm_db`
- **Username:** `postgres`
- **Password:** `dev_password_123` (or the password you set during installation)

## Recommended Tools

1. **pgAdmin 4** - Best for beginners, comes with PostgreSQL
2. **DBeaver** - Best free option with great features
3. **DataGrip** - Best for professionals (paid)
4. **VS Code Extension** - Best if you already use VS Code

## Troubleshooting

### Can't find pgAdmin?
- Check Start Menu for "pgAdmin"
- Look in: `C:\Program Files\PostgreSQL\[version]\pgAdmin 4\`
- Reinstall PostgreSQL with pgAdmin component checked

### Connection Refused?
- Make sure PostgreSQL service is running:
  ```powershell
  Get-Service | Where-Object {$_.Name -like "*postgres*"}
  ```
- Check port 5432 is not blocked by firewall

### Authentication Failed?
- Verify password is correct
- Check `pg_hba.conf` file if needed
- Default password: `dev_password_123` (if you used that during setup)

