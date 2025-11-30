-- Ensure password column is nullable (for OAuth users)
-- This is a safeguard migration in case V9 was not fully applied or had issues
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
