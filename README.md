# MullaiFarm - Premium Dog Breeding Platform

## 🚀 Quick Start

### Prerequisites
- Java 21 (JDK)
- Maven 3.9+
- Node.js 20 LTS
- PostgreSQL 16 (or Docker)

### Database Setup

#### Option 1: Using Docker (Recommended)
```bash
docker run -d \
  --name mullaifarm-db \
  -e POSTGRES_DB=mullaifarm_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=dev_password_123 \
  -p 5432:5432 \
  postgres:16-alpine
```

#### Option 2: Local PostgreSQL Installation
1. Install PostgreSQL 16 from https://www.postgresql.org/download/windows/
2. Create database:
```sql
CREATE DATABASE mullaifarm_db;
CREATE USER postgres WITH PASSWORD 'dev_password_123';
GRANT ALL PRIVILEGES ON DATABASE mullaifarm_db TO postgres;
```

### Backend Setup
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend will run on: http://localhost:8080
- GraphQL API: http://localhost:8080/graphql
- GraphiQL UI: http://localhost:8080/graphiql

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend will run on: http://localhost:5173 (or next available port)

## 📋 Features

✅ GraphQL API (Spring Boot 4.0.0)
✅ React 18.3 + TypeScript Frontend
✅ PostgreSQL Database with Flyway Migrations
✅ JWT Authentication
✅ AI Chatbot (Gemini AI ready, Mock mode default)
✅ Image Upload Service
✅ Email Service (Console mode default)
✅ Multi-tenant Support

## 🔧 Configuration

### Backend Configuration
Edit `backend/src/main/resources/application.properties`:
- Database connection settings
- JWT secret key
- Gemini API key (for real AI chatbot)
- Email settings

### Frontend Configuration
Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:8080/graphql
```

## 🧪 Testing

### GraphQL Queries
Visit http://localhost:8080/graphiql and try:
```graphql
query {
  health {
    status
    message
  }
  
  puppies {
    id
    name
    breed
    price
  }
}
```

### GraphQL Mutations
```graphql
mutation {
  register(input: {
    email: "test@example.com"
    password: "password123"
    name: "Test User"
  }) {
    token
    user {
      id
      email
    }
  }
}
```

## 📝 Database Migrations

Flyway migrations are in `backend/src/main/resources/db/migration/`
- V1__init_schema.sql - Creates all tables

## 🤖 AI Chatbot

The chatbot runs in mock mode by default. To enable Gemini AI:
1. Get API key from https://makersuite.google.com/app/apikey
2. Add to `application.properties`:
   ```
   app.chatbot.mode=gemini
   app.chatbot.gemini-api-key=YOUR_API_KEY
   ```

## 📦 Tech Stack

- **Backend**: Java 21, Spring Boot 4.0.0, GraphQL, PostgreSQL
- **Frontend**: React 18.3, TypeScript, Apollo Client, Tailwind CSS
- **Database**: PostgreSQL 16
- **AI**: Google Gemini 2.0 Flash

