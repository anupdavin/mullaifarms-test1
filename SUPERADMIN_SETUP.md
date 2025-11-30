# 👑 SuperAdmin System Setup Guide

**Date:** November 25, 2025  
**Version:** 1.0.0

---

## 🎯 What is SuperAdmin?

**SUPERADMIN** is the highest privilege level in MullaiFarm with full system control.

### **Role Hierarchy:**

```
SUPERADMIN (👑 Highest)
    ├── All ADMIN capabilities
    ├── User management (promote/demote/delete)
    ├── System statistics
    ├── Audit logs
    └── Cannot be demoted or deleted

ADMIN (🛡️ Standard)
    ├── Puppy management (CRUD)
    ├── View inquiries
    ├── Upload files
    └── Limited user access

USER (👤 Basic)
    ├── View puppies
    ├── Submit inquiries
    ├── Leave reviews
    └── Chat with AI bot
```

---

## 🔐 Default Credentials

### **SuperAdmin Account:**
- **Email:** `superadmin@mullaifarm.com`
- **Password:** `SuperAdmin@123`
- **Role:** SUPERADMIN
- **Access:** Full system control

### **Admin Account:**
- **Email:** `admin@mullaifarm.com`
- **Password:** `Admin@123`
- **Role:** ADMIN
- **Access:** Puppy & inquiry management

⚠️ **IMPORTANT**: Change these passwords immediately in production!

---

## 🚀 Setup Instructions

### **Step 1: Run Database Migration**

```bash
cd C:\Users\MeenaDavin\mullaifarm\backend

# Check migration status
mvn flyway:info

# Run migration V6
mvn flyway:migrate
```

This will:
- ✅ Create superadmin user
- ✅ Create admin user
- ✅ Add audit_logs table
- ✅ Add last_login_at and login_count columns

### **Step 2: Restart Backend**

```bash
# Stop backend
Stop-Job -Name "BackendServer"
Remove-Job -Name "BackendServer"

# Start backend
cd backend
mvn spring-boot:run
```

### **Step 3: Test Login**

1. Go to: https://mullaifarms.com/login
2. Login with `superadmin@mullaifarm.com` / `SuperAdmin@123`
3. You'll see **"👑 SuperAdmin"** link in header
4. Click to access SuperAdmin Panel

---

## 👑 SuperAdmin Panel Features

### **Dashboard**

```
┌────────────────────────────────────────────┐
│  👑 SuperAdmin Control Panel               │
├────────────────────────────────────────────┤
│  Welcome, Super Administrator              │
│  You have full system access               │
└────────────────────────────────────────────┘

System Statistics:
┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ 👥 Users │ 🐕 Puppies│ ✉️ Inquiries│ ⭐ Reviews│ 🛡️ Admins │ 👑 SuperAdmins│
│    45    │    23    │    127   │    56    │    3     │    1     │
└──────────┴──────────┴──────────┴──────────┴──────────┴──────────┘

User Management Table:
┌────┬────────────────────────┬─────────────┬──────────┬─────────────────┐
│ ID │ Email                  │ Name        │ Role     │ Actions         │
├────┼────────────────────────┼─────────────┼──────────┼─────────────────┤
│ 1  │ superadmin@...         │ Super Admin │ 👑 SUPERADMIN│ Protected   │
│ 2  │ admin@...              │ Admin       │ 🛡️ ADMIN  │ ⬇️ User  🗑️     │
│ 3  │ john@email.com         │ John Doe    │ 👤 USER   │ ⬆️ Admin  🗑️    │
└────┴────────────────────────┴─────────────┴──────────┴─────────────────┘
```

### **Available Actions**

#### **For USER accounts:**
- ⬆️ **Promote to Admin** - Grant admin privileges
- 🗑️ **Delete User** - Permanently remove user

#### **For ADMIN accounts:**
- ⬇️ **Demote to User** - Remove admin privileges  
- 🗑️ **Delete User** - Permanently remove admin

#### **For SUPERADMIN accounts:**
- 🔒 **Protected** - Cannot be modified or deleted

---

## 🔌 API Endpoints

### **SuperAdmin-Only Endpoints:**

```
GET    /api/superadmin/stats                → System statistics
GET    /api/superadmin/users                → All users list
POST   /api/superadmin/users/{id}/promote-to-admin  → Promote user
POST   /api/superadmin/users/{id}/demote-to-user    → Demote admin
DELETE /api/superadmin/users/{id}          → Delete user
GET    /api/superadmin/health-detailed     → System health check
POST   /api/superadmin/clean-duplicates    → Clean duplicate puppies
```

**Authorization:**
- Requires valid JWT token
- Must have `ROLE_SUPERADMIN`
- Returns 403 Forbidden for non-superadmins

---

## 🛡️ Security Features

### **Protection Mechanisms:**

1. **Role Verification:**
   ```java
   @PreAuthorize("hasRole('SUPERADMIN')")
   public class SuperAdminController { }
   ```

2. **Cannot Modify Superadmins:**
   - Promotion: ❌ Blocked
   - Demotion: ❌ Blocked
   - Deletion: ❌ Blocked

3. **Audit Trail:**
   - All superadmin actions logged
   - Tracks user_id, action, timestamp
   - IP address and user agent recorded

4. **Double Confirmation:**
   - Frontend shows confirmation dialog
   - Backend validates permissions
   - Database constraints prevent corruption

---

## 📊 Usage Examples

### **Promote User to Admin:**

1. Login as SUPERADMIN
2. Navigate to `/superadmin`
3. Find user in table
4. Click "⬆️ Admin" button
5. Confirm action
6. User now has ADMIN role

### **View System Stats:**

```javascript
// Frontend
const response = await axios.get('/api/superadmin/stats', {
  headers: { Authorization: `Bearer ${token}` }
});

// Response:
{
  totalUsers: 45,
  totalPuppies: 23,
  totalInquiries: 127,
  totalReviews: 56,
  adminCount: 3,
  superAdminCount: 1,
  timestamp: "2025-11-25T14:30:00"
}
```

---

## ⚠️ Important Notes

### **Production Security:**

1. **Change Default Passwords Immediately:**
   ```sql
   UPDATE users 
   SET password = '$2a$10$YOUR_NEW_BCRYPT_HASH'
   WHERE email = 'superadmin@mullaifarm.com';
   ```

2. **Limit SuperAdmin Accounts:**
   - Only create 1-2 superadmin accounts
   - Use strong, unique passwords
   - Enable 2FA (future enhancement)

3. **Monitor SuperAdmin Actions:**
   - Check audit_logs regularly
   - Alert on unusual activity
   - Review user permission changes

4. **Database Backups:**
   - Backup before any superadmin action
   - Test restore procedures
   - Keep 30-day backup history

---

## 🔄 Migration Details

### **Database Changes (V6):**

```sql
-- Creates superadmin user
INSERT INTO users (email, password, name, role)
VALUES ('superadmin@mullaifarm.com', '$2a$10$...', 'Super Administrator', 'SUPERADMIN');

-- Creates admin user
INSERT INTO users (email, password, name, role)
VALUES ('admin@mullaifarm.com', '$2a$10$...', 'Administrator', 'ADMIN');

-- Creates audit log table
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    action VARCHAR(255),
    entity_type VARCHAR(100),
    entity_id BIGINT,
    old_value TEXT,
    new_value TEXT,
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP
);

-- Adds tracking columns
ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP;
ALTER TABLE users ADD COLUMN login_count INTEGER DEFAULT 0;
```

---

## 🎯 Access URLs

- **SuperAdmin Panel:** https://mullaifarms.com/superadmin
- **Admin Panel:** https://mullaifarms.com/admin
- **Login:** https://mullaifarms.com/login

---

## 🚨 Troubleshooting

### **Can't Login as SuperAdmin:**

1. **Check migration ran:**
   ```bash
   mvn flyway:info
   # Should show V6 as "Success"
   ```

2. **Verify user exists:**
   ```sql
   SELECT * FROM users WHERE role = 'SUPERADMIN';
   ```

3. **Check password hash:**
   - Must be BCrypt format
   - Starts with `$2a$10$`
   - 60 characters total

### **403 Forbidden Error:**

1. **Check JWT token includes role:**
   - Decode token at jwt.io
   - Verify role claim exists

2. **Check Spring Security configuration:**
   - `/api/superadmin/**` requires `ROLE_SUPERADMIN`
   - Check `SecurityConfig.java`

3. **Verify user role in database:**
   ```sql
   SELECT email, role FROM users WHERE email = 'superadmin@mullaifarm.com';
   ```

---

## 📝 Changelog

### **Version 1.0.0 (November 25, 2025)**

- ✅ Added SUPERADMIN role
- ✅ Created SuperAdmin Control Panel
- ✅ User management (promote/demote/delete)
- ✅ System statistics dashboard
- ✅ Role-based security
- ✅ Audit log foundation
- ✅ Protected superadmin accounts
- ✅ Beautiful gradient UI
- ✅ Mobile responsive

---

**Next Steps:**
1. Run database migration
2. Restart backend server
3. Login as superadmin
4. Change default passwords
5. Start managing your system!

---

**Support:** For issues, check the audit logs or contact system administrator.


