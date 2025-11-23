# 🚀 MullaiFarm - Quick Start Guide

## ✅ Current Status
- **Backend**: Running on `http://localhost:8080`
- **Frontend**: Running on `http://localhost:3000` or `http://localhost:5173`
- **Database**: H2 In-Memory (Development mode)

## 🌐 Access Points

### Frontend Application
- **URL**: http://localhost:3000 (or http://localhost:5173)
- **Features**: 
  - Browse puppies
  - User authentication (Login/Register)
  - AI Chatbot widget
  - Admin dashboard

### Backend API
- **GraphQL Endpoint**: http://localhost:8080/graphql
- **GraphiQL UI**: http://localhost:8080/graphiql
- **Health Check**: http://localhost:8080/graphql (query: `{ health { status message } }`)

## 🧪 Test GraphQL API

### Using GraphiQL (http://localhost:8080/graphiql)

**Query Example:**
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
    age
    price
    description
    available
  }
}
```

**Mutation Example (Register):**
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
      name
    }
  }
}
```

**Mutation Example (Login):**
```graphql
mutation {
  login(input: {
    email: "test@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      email
      name
    }
  }
}
```

**Mutation Example (Chat):**
```graphql
mutation {
  chat(message: "What puppies do you have?") {
    response
  }
}
```

## 📋 Available Features

### ✅ Implemented
1. **GraphQL API** - Full GraphQL implementation
2. **React Frontend** - Modern UI with Apollo Client
3. **JWT Authentication** - Secure login/register
4. **Puppy Management** - CRUD operations
5. **AI Chatbot** - Mock mode (Gemini ready)
6. **Inquiry System** - Customer inquiries
7. **Image Upload** - File upload service
8. **Email Service** - Console mode (SMTP ready)
9. **Multi-tenant Support** - Tenant entity ready
10. **Database Migrations** - Flyway ready for PostgreSQL

### 🔧 Configuration

#### Backend (`backend/src/main/resources/application.properties`)
- Database: Currently H2 (switch to PostgreSQL when ready)
- JWT Secret: Change in production
- Gemini API Key: Add to enable real AI chatbot
- Email Settings: Configure SMTP for production

#### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:8080/graphql
```

## 🗄️ Database Setup

### Current: H2 In-Memory
- ✅ Working out of the box
- ⚠️ Data lost on restart
- 📝 Good for development

### Switch to PostgreSQL
See `DATABASE_SETUP.md` for detailed instructions.

Quick steps:
1. Install PostgreSQL 16 or use Docker
2. Create database: `mullaifarm_db`
3. Update `application.properties` (uncomment PostgreSQL config)
4. Restart backend

## 🤖 Enable Gemini AI Chatbot

1. Get API key from: https://makersuite.google.com/app/apikey
2. Add to `application.properties`:
   ```properties
   app.chatbot.mode=gemini
   app.chatbot.gemini-api-key=YOUR_API_KEY
   ```
3. Restart backend

## 📝 Next Steps

1. **Test the Application**
   - Visit frontend: http://localhost:3000
   - Try GraphiQL: http://localhost:8080/graphiql
   - Register a user and login
   - Browse puppies (add some via GraphQL)

2. **Add Sample Data**
   ```graphql
   mutation {
     createPuppy(input: {
       name: "Max"
       breed: "Golden Retriever"
       age: 3
       price: 1500.00
       description: "Friendly and playful golden retriever"
       available: true
     }) {
       id
       name
     }
   }
   ```

3. **Set Up PostgreSQL** (Optional)
   - Follow `DATABASE_SETUP.md`
   - Migrate from H2 to PostgreSQL

4. **Configure Production Settings**
   - Change JWT secret
   - Set up SMTP email
   - Add Gemini API key
   - Configure AWS S3 (if needed)

## 🐛 Troubleshooting

### Backend not starting?
- Check Java version: `java -version` (should be 21)
- Check port 8080: `netstat -ano | findstr ":8080"`
- Check logs in backend terminal

### Frontend not loading?
- Check Node.js version: `node -v` (should be 20+)
- Clear cache: `npm run dev -- --force`
- Check browser console for errors

### GraphQL errors?
- Verify backend is running
- Check GraphiQL for detailed error messages
- Verify CORS settings in `SecurityConfig.java`

## 📚 Documentation Files
- `README.md` - Project overview
- `DATABASE_SETUP.md` - Database configuration guide
- `QUICK_START.md` - This file

## 🎉 You're All Set!

The MullaiFarm platform is ready for development. Start building features and testing!

