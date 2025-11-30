-- Migration to add SUPERADMIN role and user
-- Version 6: Superadmin functionality

-- Step 1: Add role column if not exists (should already exist)
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'USER';

-- Step 2: Create SUPERADMIN user (only if not exists)
INSERT INTO users (email, password, name, role, created_at, created_by)
SELECT 'superadmin@mullaifarm.com', 
       '$2a$10$xZQhXWZvZhX3qKzWqN1qBOH7YqWYqWZqWZqWZqWZqWZqWZqWZqWZq', 
       'Super Administrator', 
       'SUPERADMIN', 
       CURRENT_TIMESTAMP, 
       'system'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'superadmin@mullaifarm.com');

-- Step 3: Create separate admin user (only if not exists)
INSERT INTO users (email, password, name, role, created_at, created_by)
SELECT 'admin@mullaifarm.com', 
       '$2a$10$yZQhXWZvZhX3qKzWqN1qBOH7YqWYqWZqWZqWZqWZqWZqWZqWZqWZq', 
       'Administrator', 
       'ADMIN', 
       CURRENT_TIMESTAMP, 
       'system'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@mullaifarm.com');

-- Step 4: Add audit log table for superadmin actions
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id BIGINT,
    old_value TEXT,
    new_value TEXT,
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Step 5: Create index for faster audit queries
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

-- Step 6: Add superadmin_access column to track superadmin-only features
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0;

-- Step 7: Update existing admin users to have proper audit fields
UPDATE users
SET created_by = 'system'
WHERE created_by IS NULL;

COMMENT ON TABLE audit_logs IS 'Audit trail for SUPERADMIN actions - tracks all administrative changes';
COMMENT ON COLUMN users.role IS 'User role: USER, ADMIN, or SUPERADMIN. SUPERADMIN has full system access.';

