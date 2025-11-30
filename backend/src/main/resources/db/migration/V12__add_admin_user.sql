-- Migration to add mullaifarmsindia@gmail.com as ADMIN user
-- Version 12: Add admin user for Google OAuth login

-- Insert or update admin user (only if not exists)
-- This user will be able to login via Google OAuth and will have ADMIN role
INSERT INTO users (email, password, name, role, created_at, created_by, provider, provider_id)
SELECT 'mullaifarmsindia@gmail.com', 
       NULL, -- No password needed for OAuth users
       'MullaiFarm Admin', 
       'ADMIN', 
       CURRENT_TIMESTAMP, 
       'system',
       NULL, -- Will be set when user logs in via Google
       NULL  -- Will be set when user logs in via Google
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'mullaifarmsindia@gmail.com');

-- If user already exists, update role to ADMIN (preserve existing data)
UPDATE users 
SET role = 'ADMIN',
    name = COALESCE(name, 'MullaiFarm Admin'),
    updated_at = CURRENT_TIMESTAMP
WHERE email = 'mullaifarmsindia@gmail.com' 
  AND (role IS NULL OR role != 'ADMIN');

COMMENT ON TABLE users IS 'Users table - mullaifarmsindia@gmail.com is configured as ADMIN for Google OAuth login';

