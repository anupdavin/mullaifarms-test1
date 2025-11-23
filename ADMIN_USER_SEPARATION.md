# 🔐 Admin/User Separation Guide

## ✅ Implementation Complete

Admin and user roles are now properly separated with role-based access control.

## 🎯 What's Protected

### Admin-Only Operations (Backend)
- ✅ `createPuppy` - Only admins can create puppies
- ✅ `updatePuppy` - Only admins can update puppies  
- ✅ `deletePuppy` - Only admins can delete puppies

### Public Operations (Anyone)
- ✅ `puppies` - View all puppies (public)
- ✅ `puppy` - View single puppy (public)
- ✅ `chat` - Use chatbot (public)
- ✅ `createInquiry` - Submit inquiry (public)
- ✅ `register` - Register new user (public)
- ✅ `login` - Login (public)

### Admin-Only Routes (Frontend)
- ✅ `/admin` - Admin dashboard (protected)

## 👥 User Roles

### ADMIN Role
- Full access to all features
- Can create, update, delete puppies
- Access to admin dashboard
- See "ADMIN" badge in header

### USER Role (Default)
- Can view puppies
- Can submit inquiries
- Can use chatbot
- Cannot access admin features
- Cannot create/update/delete puppies

## 🔑 Test Credentials

### Admin Account
- **Email:** `admin@mullaifarm.com`
- **Password:** `password123`
- **Role:** ADMIN

### Regular User Account
- **Email:** `john@example.com`
- **Password:** `password123`
- **Role:** USER

## 🧪 Testing Admin/User Separation

### Test 1: Admin Login
1. Login as admin: `admin@mullaifarm.com` / `password123`
2. Should see "ADMIN" badge in header
3. Should see "Admin Dashboard" link
4. Can access `/admin` route
5. Can create/update/delete puppies via GraphQL

### Test 2: User Login
1. Login as user: `john@example.com` / `password123`
2. Should NOT see "ADMIN" badge
3. Should NOT see "Admin Dashboard" link
4. Cannot access `/admin` route (redirects to home)
5. Cannot create/update/delete puppies (gets "Admin access required" error)

### Test 3: Unauthenticated
1. Not logged in
2. Can view puppies
3. Can use chatbot
4. Cannot access `/admin` route (redirects to login)

## 🔒 Security Features

### Backend Security
- ✅ JWT authentication filter validates tokens
- ✅ Role checks in resolvers
- ✅ `SecurityUtil` utility for role validation
- ✅ Admin operations throw error if not admin

### Frontend Security
- ✅ Protected routes component
- ✅ Role-based UI rendering
- ✅ Admin-only dashboard access
- ✅ Role stored in user state

## 📝 GraphQL Examples

### Admin Operations (Require Admin Role)

**Create Puppy (Admin Only):**
```graphql
mutation {
  createPuppy(input: {
    name: "New Puppy"
    breed: "Golden Retriever"
    age: 2
    price: 1500.00
    description: "Adorable puppy"
    available: true
  }) {
    id
    name
  }
}
```
*Headers required: `Authorization: Bearer <admin-token>`*

**Update Puppy (Admin Only):**
```graphql
mutation {
  updatePuppy(id: "1", input: {
    name: "Updated Name"
    price: 1600.00
  }) {
    id
    name
    price
  }
}
```

**Delete Puppy (Admin Only):**
```graphql
mutation {
  deletePuppy(id: "1")
}
```

### Public Operations (No Auth Required)

**View Puppies:**
```graphql
query {
  puppies {
    id
    name
    breed
    price
  }
}
```

**Get Current User:**
```graphql
query {
  me {
    id
    email
    name
    role
  }
}
```
*Headers required: `Authorization: Bearer <token>`*

## 🚀 Next Steps

1. **Restart Backend** - To apply JWT filter changes
2. **Test Login** - Try both admin and user accounts
3. **Test Admin Operations** - Verify only admins can create/update/delete
4. **Test Protected Routes** - Verify `/admin` is protected

## ⚠️ Important Notes

- All new registrations default to "USER" role
- Only existing admin user can create other admins (via database)
- JWT tokens include user email, role is fetched from database
- Frontend checks role for UI, backend validates for operations

