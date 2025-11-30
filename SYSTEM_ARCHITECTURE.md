# 🏗️ MullaiFarm System Architecture Documentation

**Version:** 2.0.0  
**Last Updated:** November 25, 2025  
**Production URL:** https://mullaifarms.com  
**Status:** ✅ Production Ready (C+ Grade - 7.75/10)

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [High-Level Architecture](#high-level-architecture)
4. [Frontend Architecture](#frontend-architecture)
5. [Backend Architecture](#backend-architecture)
6. [Database Schema](#database-schema)
7. [API Architecture (GraphQL)](#api-architecture-graphql)
8. [Security Architecture](#security-architecture)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [Deployment Architecture](#deployment-architecture)
11. [Key Features & Components](#key-features--components)
12. [File Upload System](#file-upload-system)
13. [AI Integration](#ai-integration)

---

## 🌐 System Overview

MullaiFarm is a **modern, full-stack dog breeding platform** with AI-powered features, multi-tenant support, and real-time customer interaction capabilities.

### **Core Purpose**
- Connect dog breeders with potential customers
- Showcase available puppies with rich media (images, videos)
- Handle customer inquiries and facilitate communication
- Provide AI-powered chatbot assistance
- Enable secure admin management

### **Key Characteristics**
- **Multi-tenant**: Support for multiple breeders
- **AI-Powered**: Gemini AI chatbot and content generation
- **Real-time**: WhatsApp integration for instant communication
- **Media-Rich**: Image and video support for puppies
- **Responsive**: Mobile-first design with Instagram-style feed
- **Secure**: JWT authentication with role-based access control (USER/ADMIN)
- **Production-Ready**: All critical bugs fixed, data integrity enforced

---

## 🛠️ Technology Stack

### **Frontend**
```
┌─────────────────────────────────────────────────────────┐
│  FRONTEND STACK                                         │
├─────────────────────────────────────────────────────────┤
│  ⚛️  React 18.3.0          - UI Framework              │
│  📘 TypeScript 5.3.0       - Type Safety               │
│  ⚡ Vite 5.0.0             - Build Tool                 │
│  🎨 Tailwind CSS 3.4.0     - Styling                   │
│  🎬 Framer Motion 12.23.24 - Animations                │
│  🔄 React Router 6.20.0    - Routing                   │
│  📊 Apollo Client 3.8.10   - GraphQL Client            │
│  🗂️  Zustand 4.5.7         - State Management          │
│  🎯 React Hook Form 7.48.0 - Form Handling             │
│  🔔 React Hot Toast 2.6.0  - Notifications             │
│  📦 Axios 1.6.0            - HTTP Client                │
└─────────────────────────────────────────────────────────┘
```

### **Backend**
```
┌─────────────────────────────────────────────────────────┐
│  BACKEND STACK                                          │
├─────────────────────────────────────────────────────────┤
│  ☕ Java 21 LTS            - Programming Language       │
│  🍃 Spring Boot 4.0.0      - Application Framework      │
│  🔐 Spring Security        - Authentication/Authorization│
│  📊 Spring Data JPA        - ORM & Data Access          │
│  🔍 GraphQL Spring Boot    - GraphQL API                │
│  🐘 PostgreSQL 15+         - Primary Database           │
│  🦅 Flyway                 - Database Migration         │
│  🔑 JJWT 0.12.6            - JWT Token Management       │
│  🤖 Google Gemini AI 3.50.0- AI Chatbot                 │
│  📦 Maven                  - Build Tool                 │
└─────────────────────────────────────────────────────────┘
```

### **Infrastructure & DevOps**
```
┌─────────────────────────────────────────────────────────┐
│  INFRASTRUCTURE                                         │
├─────────────────────────────────────────────────────────┤
│  ☁️  Cloudflare Tunnel      - Public Access            │
│  🐳 Docker Compose          - Local Development         │
│  🗄️  PostgreSQL (Docker)    - Database Container        │
│  🌐 Vite HMR                - Hot Module Replacement    │
│  📝 PowerShell Scripts      - Automation                │
└─────────────────────────────────────────────────────────┘
```

---

## 🏛️ High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                        MULLAIFARM SYSTEM                              │
│                     https://mullaifarms.com                           │
└──────────────────────────────────────────────────────────────────────┘
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE TUNNEL (WSS)                           │
│                    (Public Internet Gateway)                          │
└──────────────────────────────────────────────────────────────────────┘
                    ▼                              ▼
    ┌───────────────────────────┐    ┌───────────────────────────┐
    │   FRONTEND (React/Vite)   │    │   BACKEND (Spring Boot)   │
    │   Port: 3000              │    │   Port: 8080              │
    │                           │    │                           │
    │  • React Components       │◄───┤  • GraphQL API            │
    │  • Apollo Client          │    │  • REST Controllers       │
    │  • Zustand Store          │────┤  • Business Logic         │
    │  • Framer Motion          │    │  • Security Layer         │
    │  • Tailwind CSS           │    │  • File Upload            │
    └───────────────────────────┘    └───────────────────────────┘
                                                    ▼
                                     ┌───────────────────────────┐
                                     │  POSTGRESQL DATABASE      │
                                     │  Port: 5432               │
                                     │                           │
                                     │  • Puppies                │
                                     │  • Users                  │
                                     │  • Inquiries              │
                                     │  • Reviews                │
                                     │  • Tenants (Multi-tenant) │
                                     └───────────────────────────┘
```

---

## ⚛️ Frontend Architecture

### **Component Hierarchy**

```
App.tsx (Root)
│
├─── Router (React Router DOM)
│    │
│    ├─── Public Routes
│    │    ├─── HomePage
│    │    │    ├─── HeroSection
│    │    │    ├─── PuppyCarousel
│    │    │    │    └─── PuppyCard (multiple)
│    │    │    ├─── PuppyFilters
│    │    │    ├─── TestimonialsSection
│    │    │    ├─── NewsletterSignup
│    │    │    └─── RecentlyViewedSection
│    │    │
│    │    ├─── PuppyDetailPage
│    │    │    ├─── Image Gallery
│    │    │    ├─── Video Player
│    │    │    └─── Inquiry Form
│    │    │
│    │    └─── LoginPage
│    │
│    └─── Protected Routes (Admin)
│         └─── DashboardPage
│              ├─── PuppyList
│              │    └─── PuppyForm (Create/Edit)
│              │         ├─── ImageUpload
│              │         ├─── VideoUpload
│              │         └─── AI Generator
│              └─── InquiryList (Admin can view all inquiries)
│
│  NOTE: SuperAdminPage removed (v2.0)
│
├─── Layout Components
│    ├─── Header (with mobile menu)
│    ├─── Footer
│    └─── ChatWidget (AI Assistant)
│
└─── Animations
     ├─── RealisticPetAnimations
     ├─── FloatingDogs
     └─── DogHumanInteraction
```

### **State Management**

```
┌─────────────────────────────────────────────────────┐
│  STATE MANAGEMENT LAYERS                            │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. Zustand Store (authStore.ts)                    │
│     • User authentication state                     │
│     • JWT token management                          │
│     • Login/logout actions                          │
│                                                     │
│  2. Apollo Client Cache                             │
│     • GraphQL query results                         │
│     • Puppies data                                  │
│     • Reviews & inquiries                           │
│     • Normalized cache with automatic updates       │
│                                                     │
│  3. React Component State                           │
│     • UI state (modals, filters, forms)             │
│     • Local interactions                            │
│     • Form inputs                                   │
│                                                     │
│  4. Browser LocalStorage                            │
│     • JWT token persistence                         │
│     • Recently viewed puppies                       │
│     • User preferences                              │
└─────────────────────────────────────────────────────┘
```

### **Frontend Services**

```
services/
├── api.ts           → Base HTTP client configuration
├── auth.service.ts  → Authentication operations
├── graphql.ts       → Apollo Client setup & configuration
├── puppy.service.ts → Puppy-specific business logic
└── ai.service.ts    → AI name/description generation
```

---

## 🍃 Backend Architecture

### **Layer Architecture**

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│  GraphQL Resolvers                  REST Controllers            │
│  • QueryResolver                    • FileUploadController      │
│  • MutationResolver                 • HealthController          │
│  • PuppyResolver                    • TestController            │
│  • UserResolver                                                 │
│  • InquiryResolver                                              │
│  • ReviewResolver                                               │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SECURITY LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│  • SecurityConfig              • JwtAuthenticationFilter         │
│  • CorsConfig                  • SecurityUtil                    │
│  • GraphQLErrorHandler         • PasswordEncoderConfig           │
│  • Simplified security (USER/ADMIN only, no SUPERADMIN)        │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVICE LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  • AuthService           → User registration & login             │
│  • InquiryService        → Customer inquiry management           │
│  • EmailService          → Email notifications                   │
│  • ChatbotService        → AI chatbot (Gemini integration)       │
│  • ImageService          → Image processing & storage            │
│  • JwtTokenProvider      → JWT token generation/validation       │
│  • UserDetailsService    → Spring Security integration           │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   REPOSITORY LAYER (JPA)                         │
├─────────────────────────────────────────────────────────────────┤
│  • UserRepository        → User CRUD operations                  │
│  • PuppyRepository       → Puppy CRUD operations                 │
│  • InquiryRepository     → Inquiry CRUD operations               │
│  • ReviewRepository      → Review CRUD operations                │
│  • TenantRepository      → Tenant CRUD operations                │
│  • UserRepository        → User CRUD operations                  │
└─────────────────────────────────────────────────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA LAYER                                    │
├─────────────────────────────────────────────────────────────────┤
│  PostgreSQL Database (Port 5432)                                │
│  • Tables: users, puppies, inquiries, reviews, tenants          │
│  • Flyway migrations for version control (V1-V5)                 │
│  • Indexes for performance optimization                         │
│  • Unique constraints on puppy names                             │
│  • Age validation constraints (1-12 months)                      │
└─────────────────────────────────────────────────────────────────┘
```

### **Core Entities**

```java
// Entity Relationships

User (1) ──────────────┐
                       ▼
              (created_by)
                       │
Tenant (1) ─────► Puppy (*) ◄──────── Inquiry (*)
                       │                  │
                       │                  │
                       └──────► Review (*) │
                                          │
                                    (customer)
```

---

## 🗄️ Database Schema

### **Tables & Relationships**

```sql
┌────────────────────────┐
│   users                │
├────────────────────────┤
│ PK id                  │
│ UK email               │
│    password            │
│    name                │
│    role                │
│    created_at          │
│    updated_at          │
│    created_by          │
│    updated_by          │
│    version             │
└────────────────────────┘
          │
          │ (created_by)
          ▼
┌────────────────────────┐       ┌────────────────────────┐
│   tenants              │       │   puppies              │
├────────────────────────┤       ├────────────────────────┤
│ PK id                  │◄──────┤ PK id                  │
│ UK subdomain           │   FK  │ UK name                │
│    name                │       │    breed               │
│    email               │       │    age (1-24 months)   │
│    phone               │       │    price               │
│    active              │       │    description         │
│    created_at          │       │    image_url           │
└────────────────────────┘       │    video_url           │
                                 │    background_image_url│
                                 │    available           │
                                 │    tenant_id (FK)      │
                                 │    created_at          │
                                 │    updated_at          │
                                 │    created_by          │
                                 │    updated_by          │
                                 │    version             │
                                 └────────────────────────┘
                                          │
                          ┌───────────────┴───────────────┐
                          ▼                               ▼
                 ┌────────────────────┐       ┌────────────────────┐
                 │   inquiries        │       │   reviews          │
                 ├────────────────────┤       ├────────────────────┤
                 │ PK id              │       │ PK id              │
                 │ FK puppy_id        │       │ FK puppy_id        │
                 │    name            │       │    customer_name   │
                 │    email           │       │    customer_email  │
                 │    phone           │       │    rating (1-5)    │
                 │    message         │       │    comment         │
                 │    status          │       │    image_url       │
                 │    whatsapp_url    │       │    verified        │
                 │    created_at      │       │    created_at      │
                 │    updated_at      │       │    updated_at      │
                 │    created_by      │       │    created_by      │
                 │    updated_by      │       │    updated_by      │
                 │    version         │       │    version         │
                 └────────────────────┘       └────────────────────┘
```

### **Key Constraints**
- ✅ **Unique puppy names** (case-insensitive, enforced via database index)
- ✅ **Age constraint: 1-12 months** (puppies only, validated at entity and database level)
- ✅ **Price validation**: Must be positive
- ✅ **Cascade delete**: Inquiries deleted when puppy is deleted
- ✅ **Optimistic locking** with version column
- ✅ **Audit columns**: created_by, updated_by, created_at, updated_at
- ✅ **V5 Migration**: Cleans duplicate puppies automatically

---

## 📡 API Architecture (GraphQL)

### **GraphQL Schema**

```graphql
type Query {
    # Health Check
    health: HealthResponse!
    
    # Puppies
    puppies: [Puppy!]!
    puppy(id: ID!): Puppy
    
    # User & Auth
    me: User
    
    # Inquiries
    inquiries: [Inquiry!]!
    inquiry(id: ID!): Inquiry
    
    # Reviews
    reviews: [Review!]!
    reviewsByPuppy(puppyId: ID!): [Review!]!
}

type Mutation {
    # Authentication
    register(input: RegisterInput!): AuthResponse!
    login(input: LoginInput!): AuthResponse!
    
    # Puppy Management (Admin Only)
    createPuppy(input: PuppyInput!): Puppy!
    updatePuppy(id: ID!, input: PuppyInput!): Puppy!
    deletePuppy(id: ID!): Boolean!
    
    # Customer Actions
    createInquiry(input: InquiryInput!): Inquiry!
    createReview(input: ReviewInput!): Review!
    
    # AI Chatbot
    chat(message: String!): ChatResponse!
}
```

### **REST Endpoints**

```
POST   /api/files/upload          → Upload image/video files
GET    /api/health                → Health check endpoint
GET    /uploads/{filename}        → Serve uploaded files
GET    /graphiql                  → GraphQL playground (dev)
POST   /graphql                   → GraphQL API endpoint
```

---

## 🔐 Security Architecture

### **Authentication Flow**

```
┌──────────────┐
│   User       │
└──────┬───────┘
       │ 1. Login (email + password)
       ▼
┌─────────────────────────────────────────┐
│  POST /graphql                          │
│  mutation { login(...) }                │
└──────┬──────────────────────────────────┘
       │ 2. Validate credentials
       ▼
┌─────────────────────────────────────────┐
│  AuthService                            │
│  • Hash comparison (BCrypt)             │
│  • User lookup in database              │
└──────┬──────────────────────────────────┘
       │ 3. Generate JWT token
       ▼
┌─────────────────────────────────────────┐
│  JwtTokenProvider                       │
│  • Generate token with user email       │
│  • Set expiration (24 hours)            │
│  • Sign with secret key                 │
└──────┬──────────────────────────────────┘
       │ 4. Return token
       ▼
┌─────────────────────────────────────────┐
│  Frontend (LocalStorage)                │
│  • Store token                          │
│  • Include in future requests           │
│  • Auto-refresh on expiry               │
└─────────────────────────────────────────┘
```

### **Authorization Levels**

```
┌────────────────────────────────────────────────────┐
│  ROLE-BASED ACCESS CONTROL                         │
├────────────────────────────────────────────────────┤
│                                                    │
│  PUBLIC (No Auth)                                  │
│  ✓ View puppies                                    │
│  ✓ View reviews                                    │
│  ✓ Submit inquiries                                │
│  ✓ Chat with AI bot                                │
│                                                    │
│  USER (Authenticated)                              │
│  ✓ All public actions                              │
│  ✓ Submit reviews                                  │
│  ✓ View own inquiries                              │
│                                                    │
│  ADMIN (Authenticated + Role)                      │
│  ✓ All user actions                                │
│  ✓ Create/Edit/Delete puppies                      │
│  ✓ View all inquiries                              │
│  ✓ Upload files                                    │
│  ✓ Access admin dashboard                          │
│                                                    │
│  NOTE: SUPERADMIN role removed (v2.0)              │
│        Simplified to USER/ADMIN only                │
└────────────────────────────────────────────────────┘
```

### **Security Features**

- 🔒 **JWT Authentication**: Token-based stateless auth (no CSRF needed)
- 🔐 **BCrypt Password Hashing**: Secure password storage (10 rounds)
- 🛡️ **CORS Protection**: Configured allowed origins
- 🔑 **Role-Based Access**: USER and ADMIN roles only
- ✅ **Input Validation**: Bean validation annotations
- 🚫 **SQL Injection Prevention**: JPA parameterized queries
- 🌐 **HTTPS**: Enforced via Cloudflare Tunnel
- 🔐 **Data Integrity**: Unique constraints, age validation (1-12 months)
- ✅ **XSS Protection**: React auto-escapes, no dangerouslySetInnerHTML

---

## 🔄 Data Flow Diagrams

### **1. Puppy Browsing Flow**

```
┌──────────┐
│ Customer │
└────┬─────┘
     │ 1. Visit homepage
     ▼
┌─────────────────┐
│ HomePage.tsx    │
│ • useQuery(     │
│   GET_PUPPIES)  │
└────┬────────────┘
     │ 2. GraphQL Query
     ▼
┌─────────────────────┐
│ Apollo Client       │
│ • Cache check       │
│ • Network request   │
└────┬────────────────┘
     │ 3. HTTP POST /graphql
     ▼
┌──────────────────────────┐
│ Backend GraphQL          │
│ QueryResolver.puppies()  │
└────┬─────────────────────┘
     │ 4. Query database
     ▼
┌──────────────────────────┐
│ PuppyRepository          │
│ findAll()                │
└────┬─────────────────────┘
     │ 5. SQL Query
     ▼
┌──────────────────────────┐
│ PostgreSQL               │
│ SELECT * FROM puppies    │
└────┬─────────────────────┘
     │ 6. Return data
     ▼
┌──────────────────────────┐
│ PuppyCarousel Component  │
│ • Display puppies        │
│ • Filter & sort          │
│ • Instagram-style feed   │
└──────────────────────────┘
```

### **2. Inquiry Submission Flow**

```
┌──────────┐
│ Customer │
└────┬─────┘
     │ 1. Click "Express Interest"
     ▼
┌──────────────────┐
│ PuppyDetailPage  │
│ • Show form      │
└────┬─────────────┘
     │ 2. Fill form (name, email, phone, message)
     ▼
┌──────────────────────────┐
│ Submit Inquiry Form      │
│ useMutation(             │
│   CREATE_INQUIRY)        │
└────┬─────────────────────┘
     │ 3. GraphQL Mutation
     ▼
┌──────────────────────────┐
│ Backend MutationResolver │
│ createInquiry()          │
└────┬─────────────────────┘
     │ 4. Business logic
     ▼
┌──────────────────────────┐
│ InquiryService           │
│ • Validate puppy exists  │
│ • Create inquiry record  │
│ • Generate WhatsApp URL  │
│ • Send email (if enabled)│
└────┬─────────────────────┘
     │ 5. Save to database
     ▼
┌──────────────────────────┐
│ PostgreSQL               │
│ INSERT INTO inquiries    │
└────┬─────────────────────┘
     │ 6. Return inquiry with WhatsApp URL
     ▼
┌──────────────────────────┐
│ Frontend                 │
│ • Show success message   │
│ • Redirect to WhatsApp   │
└──────────────────────────┘
```

### **3. Admin Puppy Creation Flow (with AI & Media)**

```
┌───────┐
│ Admin │
└───┬───┘
    │ 1. Click "Add New Puppy"
    ▼
┌──────────────────────────┐
│ PuppyForm.tsx            │
│ • Modern gradient UI     │
│ • Split media gallery    │
└────┬─────────────────────┘
     │ 2. Enter breed
     ▼
┌──────────────────────────┐
│ Click "Generate with AI" │
└────┬─────────────────────┘
     │ 3. AI Service request
     ▼
┌──────────────────────────┐
│ ai.service.ts            │
│ • Call backend AI API    │
│ • Fallback client-side   │
└────┬─────────────────────┘
     │ 4. Generate name & description
     ▼
┌──────────────────────────┐
│ Auto-fill form fields    │
└────┬─────────────────────┘
     │ 5. Upload image
     ▼
┌──────────────────────────┐
│ ImageUpload.tsx          │
│ • Click blue button      │
│ • Select file            │
└────┬─────────────────────┘
     │ 6. POST /api/files/upload
     ▼
┌──────────────────────────┐
│ FileUploadController     │
│ • Validate file          │
│ • Save to uploads/       │
│ • Return URL             │
└────┬─────────────────────┘
     │ 7. Set imageUrl in form
     ▼
┌──────────────────────────┐
│ Upload video (optional)  │
│ VideoUpload.tsx          │
│ • Click purple button    │
└────┬─────────────────────┘
     │ 8. Submit form
     ▼
┌──────────────────────────┐
│ useMutation(             │
│   CREATE_PUPPY)          │
└────┬─────────────────────┘
     │ 9. GraphQL Mutation
     ▼
┌──────────────────────────┐
│ MutationResolver         │
│ createPuppy()            │
│ • Validate age (1-24)    │
│ • Validate unique name   │
│ • Set audit fields       │
└────┬─────────────────────┘
     │ 10. Save to database
     ▼
┌──────────────────────────┐
│ PostgreSQL               │
│ INSERT INTO puppies      │
└────┬─────────────────────┘
     │ 11. Success notification
     ▼
┌──────────────────────────┐
│ Frontend                 │
│ • Show success toast     │
│ • Refresh puppy list     │
│ • Close modal            │
└──────────────────────────┘
```

---

## 🌍 Deployment Architecture

### **Production Deployment**

```
┌───────────────────────────────────────────────────────────────────┐
│                         INTERNET                                   │
│                   (Public Access)                                  │
└───────────────────────────────┬───────────────────────────────────┘
                                │
                                ▼
                ┌───────────────────────────────┐
                │   CLOUDFLARE TUNNEL (CDN)     │
                │   https://mullaifarms.com     │
                │                               │
                │   • SSL/TLS Termination       │
                │   • DDoS Protection           │
                │   • Global CDN                │
                │   • WebSocket Support         │
                └───────────┬───────────────────┘
                            │
            ┌───────────────┴───────────────┐
            ▼                               ▼
┌──────────────────────┐        ┌──────────────────────┐
│  FRONTEND SERVER     │        │  BACKEND SERVER      │
│  localhost:3000      │        │  localhost:8080      │
│                      │        │                      │
│  • Vite Dev Server   │        │  • Spring Boot       │
│  • React SPA         │        │  • Embedded Tomcat   │
│  • Static Assets     │        │  • GraphQL API       │
│  • HMR (WebSocket)   │        │  • REST Endpoints    │
└──────────────────────┘        └──────────┬───────────┘
                                            │
                                            ▼
                                ┌──────────────────────┐
                                │  POSTGRESQL DB       │
                                │  localhost:5432      │
                                │                      │
                                │  • Docker Container  │
                                │  • Persistent Volume │
                                │  • Flyway Migrations │
                                └──────────────────────┘
```

### **Local Development Setup**

```
Developer Machine (Windows)
│
├── Terminal 1: PostgreSQL
│   └── docker-compose up postgres
│
├── Terminal 2: Backend
│   └── mvn spring-boot:run (Port 8080)
│
├── Terminal 3: Frontend
│   └── npm run dev (Port 3000)
│
└── Terminal 4: Cloudflare Tunnel
    └── cloudflared tunnel run (Public access)
```

---

## 📦 Key Features & Components

### **1. Instagram-Style Mobile Feed**

```
Mobile View (< 768px):
┌─────────────────────────────┐
│  ┌─────────────────────────┐│
│  │ 🐕 Max • Golden Retriever││
│  │ ♥️                       ││
│  ├─────────────────────────┤│
│  │                         ││
│  │   [Puppy Image]         ││
│  │                         ││
│  │   ▶️ Video   Available  ││
│  ├─────────────────────────┤│
│  │ ♥️  💬                  ││
│  │ $1,500                  ││
│  │ Description...          ││
│  │ [Express Interest →]    ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🐕 Bella • Labrador     ││
│  │ ...                     ││
│  └─────────────────────────┘│
└─────────────────────────────┘
     (Vertical Scrolling)
```

### **2. Admin Puppy Management**

```
┌──────────────────────────────────────────────────────────┐
│  PUPPY FORM (Create/Edit)                                │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 🤖 AI ASSISTANT                  [Generate with AI]│ │
│  │ Let AI generate creative name and description      │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌──────────────────────┐ ┌──────────────────────────┐ │
│  │ Name *               │ │ Breed *                  │ │
│  │ [              ]     │ │ [                  ]     │ │
│  └──────────────────────┘ └──────────────────────────┘ │
│                                                          │
│  ┌──────────────────────┐ ┌──────────────────────────┐ │
│  │ Age (months) *       │ │ Price ($) *              │ │
│  │ [    0-24      ]     │ │ [              ]         │ │
│  └──────────────────────┘ └──────────────────────────┘ │
│                                                          │
│  ━━━━━━━━━━━━━━━ Media Gallery ━━━━━━━━━━━━━━━━━━━━━  │
│                                                          │
│  ┌────────────────────────┐ ┌────────────────────────┐ │
│  │ 📸 PUPPY IMAGE        │ │ 🎥 PUPPY VIDEO        │ │
│  │ Required *            │ │ Optional              │ │
│  ├────────────────────────┤ ├────────────────────────┤ │
│  │ ┌────────────────────┐ │ │ ┌────────────────────┐ │ │
│  │ │🔵 Upload Image     │ │ │ │🟣 Upload Video     │ │ │
│  │ │  from Device       │ │ │ │  from Device       │ │ │
│  │ └────────────────────┘ │ │ └────────────────────┘ │ │
│  │ ┌────────────────────┐ │ │ ┌────────────────────┐ │ │
│  │ │🔗 Or Use Image URL │ │ │ │🎬 Or Use Video URL │ │ │
│  │ └────────────────────┘ │ │ └────────────────────┘ │ │
│  └────────────────────────┘ └────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Description *                                      │ │
│  │ [                                                  ]│ │
│  │ [                                                  ]│ │
│  │ 247 characters                                     │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ ✅ Available for adoption                          │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────┐ ┌────────────────────────────┐ │
│  │ ✅ Create Puppy    │ │ Cancel                     │ │
│  └────────────────────┘ └────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### **3. File Upload System**

```
Frontend Component
│
├─── ImageUpload.tsx / VideoUpload.tsx
│    │
│    ├─── User selects file
│    │    • Click "Upload from Device" button
│    │    • File picker opens
│    │
│    ├─── File validation
│    │    • Image: max 10MB, types: PNG/JPG/GIF
│    │    • Video: max 100MB, types: MP4/MOV/AVI
│    │
│    └─── Upload with progress
│         • FormData with file
│         • onUploadProgress callback
│         • Progress bar update
│
│ POST /api/files/upload (multipart/form-data)
│
▼
Backend FileUploadController
│
├─── Validate authentication (JWT)
│
├─── Validate file
│    • Check file type
│    • Check file size
│    • Sanitize filename
│
├─── Save file
│    • Generate unique filename
│    • Save to ./uploads/ directory
│    • Create URL path
│
└─── Return URL
     • Format: /uploads/filename.ext
     • Frontend uses this in puppy data
```

---

## 🤖 AI Integration

### **Chatbot Architecture**

```
┌──────────────┐
│ ChatWidget   │ (Frontend)
└──────┬───────┘
       │ User types message
       ▼
┌─────────────────────────┐
│ POST /graphql           │
│ mutation { chat(...) }  │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────┐
│ ChatbotService          │ (Backend)
│ • Mode check            │
│   - "mock": Mock responses
│   - "gemini": Google AI │
└──────┬──────────────────┘
       │
       ├──► Mock Mode ────────────────────┐
       │    • Pre-defined responses       │
       │    • FAQs about puppies          │
       │                                  │
       └──► Gemini Mode ─────────────────►│
            • Call Gemini API             │
            • Model: gemini-2.0-flash-exp │
            • Context: MullaiFarm info    │
            • Return AI response          │
                                          ▼
                              ┌──────────────────────┐
                              │ Display in chat UI   │
                              │ • User message (right)│
                              │ • Bot response (left) │
                              └──────────────────────┘
```

### **AI Name/Description Generation**

```
PuppyForm → Click "Generate with AI"
   │
   ▼
ai.service.ts
   │
   ├─→ Try Backend API
   │   POST /api/ai/generate-puppy-details
   │   • breed, age, imageUrl
   │   • Gemini AI generates creative content
   │
   └─→ Fallback (Client-Side)
       • Random name from curated list
       • Template-based description
       • Breed-specific traits
       • Always works (no API needed)
```

---

## 📊 Component Feature Matrix

| Component | Purpose | Key Features |
|-----------|---------|--------------|
| **HomePage** | Main landing page | Hero section, Puppy gallery, Filters, Testimonials |
| **PuppyCarousel** | Puppy display | Desktop carousel, Mobile Instagram feed, Video badges |
| **PuppyCard** | Individual puppy | Like button, Share, Hover animations, Quick view |
| **PuppyDetailPage** | Detailed view | Image gallery, Video player, Inquiry form, Auto-scroll |
| **PuppyForm** | Admin management | AI generation, Image/Video upload, Split gallery |
| **PuppyFilters** | Search & filter | Breed, Price, Age, Availability, Search query |
| **TestimonialsSection** | Social proof | Carousel slider, Star ratings, Verified badges |
| **ChatWidget** | Customer support | AI chatbot, Floating widget, Message history |
| **Header** | Navigation | Mobile menu, Logo, Auth status, Responsive |
| **Footer** | Site info | Links, Social media, Contact info |

---

## 🔄 Real-Time Features

### **WebSocket Connections**

```
Frontend (HMR):
┌────────────────────────────┐
│ Vite Dev Server            │
│ ws://localhost:3000        │
│ • Hot Module Replacement   │
│ • Auto-reload on changes   │
└────────────────────────────┘

Production:
┌────────────────────────────┐
│ Cloudflare Tunnel          │
│ wss://mullaifarms.com      │
│ • Secure WebSocket         │
│ • Real-time updates        │
└────────────────────────────┘
```

---

## 📱 Responsive Design Breakpoints

```
┌──────────────────────────────────────────────────────┐
│  TAILWIND BREAKPOINTS                                │
├──────────────────────────────────────────────────────┤
│  sm:  640px+   →  Small tablets                      │
│  md:  768px+   →  Tablets                            │
│  lg:  1024px+  →  Laptops                            │
│  xl:  1280px+  →  Desktops                           │
│  2xl: 1536px+  →  Large Monitors                     │
└──────────────────────────────────────────────────────┘

Mobile-First Strategy:
• Default styles for mobile (< 640px)
• Progressive enhancement for larger screens
• Instagram-style feed on mobile
• Horizontal carousel on desktop
```

---

## 🎨 Design System

### **Color Palette**

```css
/* Warm Theme (Primary) */
--warm-50:  #faf9f7;    /* Background */
--warm-100: #f5f1ed;    /* Light accent */
--warm-200: #ede6dd;    /* Borders */
--warm-300: #d9cbb8;    /* Muted */
--warm-400: #c5b197;    /* Secondary */
--warm-500: #b19776;    /* Primary light */
--warm-600: #9d7d55;    /* Primary */
--warm-700: #896334;    /* Primary dark */
--warm-800: #754913;    /* Headers */

/* Accent Colors */
--gold:     #DAA520;    /* Star ratings */
--blue:     #3B82F6;    /* Image uploads */
--purple:   #A855F7;    /* Video uploads, AI */
--green:    #10B981;    /* Success, Available */
--red:      #EF4444;    /* Errors, Delete */
```

---

## 🗺️ Routing Structure

```
/                      → HomePage (Public)
├── /puppy/:id         → PuppyDetailPage (Public)
│   └── #video         → Auto-play video section
│
├── /login             → LoginPage (Public)
│
└── /admin             → DashboardPage (Protected)
    ├── Puppies tab    → PuppyList + PuppyForm
    └── Inquiries tab  → InquiryList
```

---

## 🔍 Data Models

### **Puppy Entity (Complete)**

```typescript
interface Puppy {
  id: string;
  name: string;              // Unique, required
  breed: string;             // Required
  age: number;               // 1-24 months
  price: number;             // > 0
  description: string;       // 100-500 chars recommended
  imageUrl: string;          // Required
  videoUrl?: string;         // Optional
  backgroundImageUrl?: string;
  available: boolean;        // Default: true
  createdAt: string;         // Auto-generated
  updatedAt: string;         // Auto-updated
  createdBy: string;         // Audit field
  updatedBy: string;         // Audit field
  version: number;           // Optimistic locking
}
```

---

## 🎯 Performance Optimizations

```
Frontend:
✅ Code splitting (React.lazy)
✅ Image lazy loading
✅ Apollo Client caching
✅ Memoized components (useMemo)
✅ Debounced search filters
✅ Optimized re-renders
✅ Compressed assets (Vite)

Backend:
✅ Database indexing (puppy name, email, status)
✅ JPA fetch optimization
✅ Connection pooling
✅ Flyway migrations (no runtime schema changes)
✅ GraphQL field-level resolution
✅ Lazy loading relationships

Database:
✅ B-tree indexes on foreign keys
✅ Unique constraints for data integrity
✅ Cascading deletes
✅ Optimistic locking (version column)
```

---

## 🚀 Deployment Checklist

### **Production Readiness**

- ✅ **Security**
  - [x] JWT authentication (stateless, no CSRF needed)
  - [x] Password hashing (BCrypt, 10 rounds)
  - [x] CORS configuration
  - [x] Input validation (Bean validation)
  - [x] XSS protection (React auto-escapes)
  - [x] SQL injection prevention (JPA)
  - [ ] Environment variables for secrets (recommended)

- ✅ **Database**
  - [x] PostgreSQL setup
  - [x] Flyway migrations (V1-V5)
  - [x] Unique constraints (puppy names)
  - [x] Indexes created
  - [x] Age validation (1-12 months, entity + DB level)
  - [x] Duplicate cleanup migration (V5)

- ✅ **Features**
  - [x] Puppy CRUD operations
  - [x] Image & video uploads
  - [x] Customer inquiries
  - [x] Reviews & testimonials
  - [x] AI chatbot
  - [x] WhatsApp integration
  - [x] Mobile responsive design
  - [x] Instagram-style feed

- ✅ **Critical Bugs Fixed (v2.0)**
  - [x] Duplicate puppies (unique constraints + migration)
  - [x] Admin inquiry access (checkAdminAccess method)
  - [x] Inquiry save-to-database (verified working)
  - [x] Search functionality (price, age, breed filters)
  - [x] Security documentation (CSRF clarification)

- ⚠️ **Pending Enhancements**
  - [ ] Email notifications (currently in console mode)
  - [ ] Payment gateway integration
  - [ ] AWS S3 for file storage (currently local)
  - [ ] Production Gemini AI key
  - [ ] SSL certificate (Cloudflare handles this)
  - [ ] Rate limiting (nice to have)

---

## 📂 Project Structure

```
mullaifarm/
│
├── backend/                          → Spring Boot Application
│   ├── src/main/java/com/mullaifarm/
│   │   ├── config/                   → Configuration classes
│   │   │   ├── SecurityConfig.java
│   │   │   ├── CorsConfig.java
│   │   │   ├── JwtAuthenticationFilter.java
│   │   │   └── GraphQLErrorHandler.java
│   │   │
│   │   ├── controller/               → REST Controllers
│   │   │   ├── FileUploadController.java
│   │   │   └── HealthController.java
│   │   │
│   │   ├── graphql/resolver/         → GraphQL Resolvers
│   │   │   ├── QueryResolver.java
│   │   │   ├── MutationResolver.java
│   │   │   ├── PuppyResolver.java
│   │   │   ├── UserResolver.java
│   │   │   ├── InquiryResolver.java
│   │   │   └── ReviewResolver.java
│   │   │
│   │   ├── service/                  → Business Logic
│   │   │   ├── AuthService.java
│   │   │   ├── InquiryService.java
│   │   │   ├── ChatbotService.java
│   │   │   ├── EmailService.java
│   │   │   ├── ImageService.java
│   │   │   └── JwtTokenProvider.java
│   │   │
│   │   ├── repository/               → Data Access Layer
│   │   │   ├── PuppyRepository.java
│   │   │   ├── UserRepository.java
│   │   │   ├── InquiryRepository.java
│   │   │   ├── ReviewRepository.java
│   │   │   └── TenantRepository.java
│   │   │
│   │   ├── entity/                   → JPA Entities
│   │   │   ├── Puppy.java
│   │   │   ├── User.java
│   │   │   ├── Inquiry.java
│   │   │   ├── Review.java
│   │   │   ├── Tenant.java
│   │   │   └── BaseAuditEntity.java
│   │   │
│   │   └── dto/                      → Data Transfer Objects
│   │       ├── PuppyInput.java
│   │       ├── LoginInput.java
│   │       ├── RegisterInput.java
│   │       ├── InquiryInput.java
│   │       └── ReviewInput.java
│   │
│   └── src/main/resources/
│       ├── application.properties    → Configuration
│       ├── graphql/schema.graphqls   → GraphQL Schema
│       └── db/migration/             → Flyway SQL Migrations
│           ├── V1__init_schema.sql
│           ├── V2__add_whatsapp_url_to_inquiries.sql
│           ├── V3__add_audit_columns.sql
│           ├── V4__add_reviews_and_videos.sql
│           └── V5__add_unique_constraint_and_cleanup.sql
│               (Removes duplicates, adds unique index, age validation)
│
├── frontend/                         → React Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/                → Admin-only components
│   │   │   │   ├── PuppyForm.tsx (with AI generation)
│   │   │   │   ├── PuppyList.tsx
│   │   │   │   ├── InquiryList.tsx (admin can view all)
│   │   │   │   ├── ImageUpload.tsx
│   │   │   │   └── VideoUpload.tsx
│   │   │   │
│   │   │   ├── puppy/                → Puppy-related components
│   │   │   │   ├── PuppyCard.tsx
│   │   │   │   ├── PuppyCarousel.tsx
│   │   │   │   ├── PuppyFilters.tsx
│   │   │   │   └── RecentlyViewed.tsx
│   │   │   │
│   │   │   ├── layout/               → Layout components
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   └── NewsletterSignup.tsx
│   │   │   │
│   │   │   ├── reviews/              → Reviews & testimonials
│   │   │   │   └── TestimonialsSection.tsx
│   │   │   │
│   │   │   ├── chat/                 → AI chatbot
│   │   │   │   └── ChatWidget.tsx
│   │   │   │
│   │   │   ├── animations/           → SVG animations
│   │   │   │   ├── RealisticPetAnimations.tsx
│   │   │   │   ├── FloatingDogs.tsx
│   │   │   │   └── DogBreeds.tsx
│   │   │   │
│   │   │   └── auth/                 → Authentication
│   │   │       └── ProtectedRoute.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── public/               → Public pages
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── PuppyDetailPage.tsx
│   │   │   │   └── LoginPage.tsx
│   │   │   │
│   │   │   └── admin/                → Admin pages
│   │   │       └── DashboardPage.tsx (USER/ADMIN only)
│   │   │
│   │   ├── services/                 → API & Business Logic
│   │   │   ├── api.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── graphql.ts
│   │   │   ├── puppy.service.ts
│   │   │   └── ai.service.ts
│   │   │
│   │   ├── graphql/                  → GraphQL Operations
│   │   │   ├── queries.ts
│   │   │   └── mutations.ts
│   │   │
│   │   ├── store/                    → State Management
│   │   │   └── authStore.ts (Zustand)
│   │   │
│   │   └── utils/                    → Utility Functions
│   │       └── imageUrl.ts
│   │
│   ├── public/                       → Static Assets
│   │   └── logo.png
│   │
│   └── vite.config.ts                → Vite Configuration
│
├── scripts/                          → Automation Scripts
│   ├── start-cloudflare-tunnel.ps1
│   ├── setup-postgres.ps1
│   └── start-all-services.ps1
│
└── docker-compose.yml                → Docker Services
```

---

## 🔐 Security Implementation

### **JWT Token Flow**

```
1. Login
   User → Backend → Validate credentials → Generate JWT
   
2. Token Structure
   Header:  { "alg": "HS256", "typ": "JWT" }
   Payload: { "sub": "user@email.com", "iat": 1234567890, "exp": 1234654290 }
   Signature: HMACSHA256(header + payload, secret)

3. Token Usage
   Frontend → Every Request → Authorization: Bearer <token>
   Backend → JwtAuthenticationFilter → Validate → Extract user → Set SecurityContext

4. Token Validation
   • Signature verification
   • Expiration check (24 hours)
   • Email extraction
   • Role-based authorization
```

### **Password Security**

```java
// Registration
plain_password → BCrypt.hash(password, strength=10) → $2a$10$hashed_password_60_chars

// Login
input_password → BCrypt.compare(input, stored_hash) → boolean (match/no match)

// Features:
• Salt automatically generated
• 10 rounds of hashing (2^10 = 1024 iterations)
• Resistant to rainbow table attacks
```

---

## 📈 Scalability Considerations

### **Current Capacity**

```
┌────────────────────────────────────────────────────┐
│  ESTIMATED CAPACITY (Single Instance)              │
├────────────────────────────────────────────────────┤
│  Concurrent Users:        ~500                     │
│  Database Connections:    20 (default pool)        │
│  File Storage:            Disk-based (expandable)  │
│  API Requests/sec:        ~100-200                 │
└────────────────────────────────────────────────────┘
```

### **Scaling Strategies (Future)**

```
Horizontal Scaling:
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Frontend #1  │  │ Frontend #2  │  │ Frontend #N  │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       └──────────────────┴──────────────────┘
                         │
                    Load Balancer
                         │
       ┌─────────────────┴──────────────────┐
       ▼                                    ▼
┌──────────────┐                     ┌──────────────┐
│ Backend #1   │                     │ Backend #2   │
└──────┬───────┘                     └──────┬───────┘
       └──────────────────┬──────────────────┘
                         ▼
                  ┌──────────────┐
                  │ PostgreSQL   │
                  │ (Read Replicas)
                  └──────────────┘
```

---

## 🛡️ Error Handling

### **Error Flow**

```
Frontend Error Handling:
┌─────────────────────────────────────────────┐
│  1. GraphQL Errors                          │
│     • Apollo Client errorPolicy: 'all'      │
│     • Display user-friendly messages        │
│     • Log to console (dev mode)             │
│                                             │
│  2. Network Errors                          │
│     • Connection refused → Show offline UI  │
│     • Timeout → Retry mechanism             │
│     • 500 errors → Generic error message    │
│                                             │
│  3. Validation Errors                       │
│     • Client-side (React Hook Form)         │
│     • Server-side (Bean Validation)         │
│     • Display field-level errors            │
│                                             │
│  4. File Upload Errors                      │
│     • Size validation                       │
│     • Type validation                       │
│     • Progress feedback                     │
└─────────────────────────────────────────────┘

Backend Error Handling:
┌─────────────────────────────────────────────┐
│  GraphQLErrorHandler                        │
│  • Catches all exceptions                   │
│  • Returns standardized error format        │
│  • Logs errors with stack traces            │
│  • Masks sensitive information              │
└─────────────────────────────────────────────┘
```

---

## 🎭 Animation System

### **Animation Components**

```
RealisticPetAnimations.tsx
├── Golden Retriever    → Tail wag, head tilt, ear flop
├── Husky               → Blue eyes, pointed ears, tail curl
├── Beagle              → Floppy ears, fast tail wag
├── Orange Tabby Cat    → Whisker twitch, tail curl, stripes
├── Siamese Cat         → Blue eyes, color points, elegant pose
└── Persian Cat         → Fluffy coat, flat face, round eyes

Animations Used:
• breathe (body movement)
• tail-wag (excited wagging)
• ear-flop (floppy ear movement)
• head-tilt (curious head motion)
• blink (eye blinking)
• whisker-twitch (cat whiskers)
• pupil-move (eye movement)
```

---

## 📊 Analytics & Monitoring (Planned)

```
Frontend Monitoring:
• Page load times
• Component render performance
• API request latency
• Error tracking
• User interactions

Backend Monitoring:
• API response times
• Database query performance
• Error rates
• Memory usage
• Active connections
```

---

## 🔮 Future Enhancements

### **Roadmap**

```
Phase 1 (Current): ✅ COMPLETED
├── Core puppy management
├── Customer inquiries
├── AI chatbot
├── Image & video uploads
├── Responsive design
└── WhatsApp integration

Phase 2 (Planned):
├── Payment gateway (Stripe/PayPal)
├── Email notifications (SMTP)
├── AWS S3 file storage
├── Advanced analytics dashboard
├── Multi-language support
└── Progressive Web App (PWA)

Phase 3 (Future):
├── Mobile apps (React Native)
├── Video chat consultations
├── Breeding program management
├── Health records & veterinary integration
└── Automated social media posting
```

---

## 📝 Configuration Files

### **Key Configuration Points**

```yaml
# Backend (application.properties)
server.port: 8080
database: PostgreSQL (localhost:5432)
jwt.secret: (256-bit key)
jwt.expiration: 24 hours
file.storage: local (./uploads/)
ai.mode: mock (or gemini)
email.mode: console (or smtp)

# Frontend (vite.config.ts)
dev.port: 3000
hmr: localhost (dev) / mullaifarms.com (prod)
proxy:
  /api → localhost:8080
  /graphql → localhost:8080
  /uploads → localhost:8080

# Docker (docker-compose.yml)
postgres: 5432
volumes: ./postgres-data
environment: POSTGRES_PASSWORD
```

---

## 🎨 UI/UX Highlights

### **Design Philosophy**

1. **Mobile-First Responsive**
   - Instagram-style vertical feed on mobile
   - Horizontal carousel on desktop
   - Touch-friendly interactions

2. **Warm, Welcoming Color Scheme**
   - Brown/tan "warm" palette
   - Reflects natural, earthy farm theme
   - Professional yet friendly

3. **Micro-Interactions**
   - Hover animations
   - Like button feedback
   - Scroll-reveal effects
   - Loading states

4. **Accessibility**
   - Semantic HTML
   - ARIA labels
   - Keyboard navigation
   - Screen reader friendly

---

## 🎯 Key Metrics

```
┌────────────────────────────────────────────┐
│  CODE STATISTICS                           │
├────────────────────────────────────────────┤
│  Backend:                                  │
│  • Java Files:         47                  │
│  • Services:            7                  │
│  • Repositories:        5                  │
│  • Controllers:         3                  │
│  • GraphQL Resolvers:   6                  │
│  • Entities:            5                  │
│  • Security: Simplified (USER/ADMIN only)  │
│                                            │
│  Frontend:                                 │
│  • React Components:   ~30                 │
│  • Pages:               4                  │
│  • Services:            5                  │
│  • GraphQL Operations: 15+                 │
│  • Animations:          5                  │
│                                            │
│  Database:                                 │
│  • Tables:              5                  │
│  • Migrations:          5 (V1-V5)          │
│  • Indexes:             8+                 │
│  • Constraints:         Unique names, age validation │
│                                            │
│  Total Lines of Code:  ~15,000             │
└────────────────────────────────────────────┘
```

---

## 🏁 Summary

**MullaiFarm** is a production-ready, modern dog breeding platform featuring:

- ✅ **Full-stack TypeScript/Java architecture**
- ✅ **GraphQL API** for efficient data fetching
- ✅ **AI-powered** chatbot and content generation
- ✅ **Responsive design** with mobile Instagram-style feed
- ✅ **Secure authentication** with JWT (USER/ADMIN roles)
- ✅ **Rich media support** (images + videos)
- ✅ **Real-time communication** via WhatsApp
- ✅ **Multi-tenant ready** for scaling
- ✅ **Database migrations** for version control (V1-V5)
- ✅ **Modern animations** and micro-interactions
- ✅ **Data integrity** enforced (unique names, age validation)
- ✅ **Production-ready** (all critical bugs fixed)

### **Recent Updates (v2.0.0)**
- ✅ Removed SUPERADMIN role (simplified to USER/ADMIN)
- ✅ Fixed duplicate puppies issue (unique constraints)
- ✅ Fixed admin inquiry access (checkAdminAccess method)
- ✅ Verified inquiry save-to-database flow
- ✅ Enhanced search functionality (price, age, breed filters)
- ✅ Improved security documentation (CSRF not needed for JWT)
- ✅ Production grade: C+ (7.75/10) - Ready for deployment

### **Production URLs**
- 🌐 **Public Site**: https://mullaifarms.com
- 🔧 **Admin Panel**: https://mullaifarms.com/admin
- 📊 **GraphQL Playground**: http://localhost:8080/graphiql (dev only)

### **Version History**
- **v2.0.0** (Nov 25, 2025): Removed SUPERADMIN, fixed critical bugs, production-ready
- **v1.0.0** (Initial): Base implementation with multi-tenant support

---

**Last Updated**: November 25, 2025  
**Maintained By**: MullaiFarm Development Team  
**License**: Proprietary

---

