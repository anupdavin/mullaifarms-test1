-- Add OAuth support to users table
-- Version 9: Add OAuth provider fields

-- Make password nullable (OAuth users don't have passwords)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- Add OAuth provider fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(255);

-- Create unique index for provider + provider_id combination
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_provider_provider_id 
ON users(provider, provider_id) 
WHERE provider IS NOT NULL AND provider_id IS NOT NULL;

-- Add index for email lookups (already exists but ensure it's there)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

