-- Manual fix for Google OAuth password constraint issue
-- This script makes the password column nullable to support OAuth users
-- Execute this script if Flyway migration V9 hasn't been applied automatically

-- Make password nullable (OAuth users don't have passwords)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- Add OAuth provider fields if they don't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(255);

-- Create unique index for provider + provider_id combination
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_provider_provider_id 
ON users(provider, provider_id) 
WHERE provider IS NOT NULL AND provider_id IS NOT NULL;

-- Add index for email lookups (ensure it exists)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Verify the changes
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;
