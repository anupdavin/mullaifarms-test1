# Database Setup Guide

## Current Status
✅ **Application is running with H2 In-Memory Database** (Development mode)

## To Switch to PostgreSQL

### Step 1: Install PostgreSQL

**Option A: Using Docker (Recommended)**
```powershell
# Install Docker Desktop from https://www.docker.com/products/docker-desktop/
# Then run:
docker run -d --name mullaifarm-db -e POSTGRES_DB=mullaifarm_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=dev_password_123 -p 5432:5432 postgres:16-alpine
```

**Option B: Local Installation**
1. Download PostgreSQL 16 from: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember the password you set for 'postgres' user
4. Start PostgreSQL service

### Step 2: Create Database
```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE mullaifarm_db;

-- Verify
\l
```

### Step 3: Update Configuration
Edit `backend/src/main/resources/application.properties`:

**Comment out H2 configuration:**
```properties
# spring.datasource.url=jdbc:h2:mem:mullaifarm
# spring.datasource.driver-class-name=org.h2.Driver
# spring.jpa.hibernate.ddl-auto=update
# spring.flyway.enabled=false
```

**Uncomment PostgreSQL configuration:**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/mullaifarm_db
spring.datasource.username=postgres
spring.datasource.password=dev_password_123
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
spring.flyway.baseline-on-migrate=true
```

### Step 4: Restart Backend
```powershell
cd backend
mvn spring-boot:run
```

Flyway will automatically create all tables on first startup.

## Current Database (H2)
- **Type**: In-Memory H2 Database
- **Status**: ✅ Working
- **Tables**: Auto-created by Hibernate
- **Data**: Lost on restart (development only)

## PostgreSQL Database Schema
The migration file `V1__init_schema.sql` creates:
- `users` - User accounts
- `tenants` - Multi-tenant support
- `puppies` - Puppy listings
- `inquiries` - Customer inquiries

All tables include proper indexes and foreign keys.

