-- Add audit columns to all tables for tracking creation, modification, and user actions
-- Industry best practice: created_at, updated_at, created_by, updated_by

-- Users table audit columns
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by VARCHAR(255),
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(255);

-- Update existing records to have timestamps
UPDATE users SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL;
UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL;

-- Puppies table audit columns
ALTER TABLE puppies 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by VARCHAR(255),
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(255);

-- Update existing records
UPDATE puppies SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL;
UPDATE puppies SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL;

-- Inquiries table audit columns (already has created_at, just add missing ones)
ALTER TABLE inquiries 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS created_by VARCHAR(255),
ADD COLUMN IF NOT EXISTS updated_by VARCHAR(255);

-- Update existing records
UPDATE inquiries SET updated_at = created_at WHERE updated_at IS NULL;
UPDATE inquiries SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL;

-- Tenants table audit columns (if exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tenants') THEN
        ALTER TABLE tenants 
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ADD COLUMN IF NOT EXISTS created_by VARCHAR(255),
        ADD COLUMN IF NOT EXISTS updated_by VARCHAR(255);
        
        UPDATE tenants SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL;
        UPDATE tenants SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL;
    END IF;
END $$;

-- Create indexes for audit columns (for faster queries)
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_users_updated_at ON users(updated_at);
CREATE INDEX IF NOT EXISTS idx_puppies_created_at ON puppies(created_at);
CREATE INDEX IF NOT EXISTS idx_puppies_updated_at ON puppies(updated_at);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_inquiries_updated_at ON inquiries(updated_at);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to auto-update updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_puppies_updated_at ON puppies;
CREATE TRIGGER update_puppies_updated_at 
    BEFORE UPDATE ON puppies 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_inquiries_updated_at ON inquiries;
CREATE TRIGGER update_inquiries_updated_at 
    BEFORE UPDATE ON inquiries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add version column for optimistic locking (industry best practice)
ALTER TABLE users ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 0;
ALTER TABLE puppies ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 0;
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 0;

-- Add soft delete support (industry best practice for data retention)
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE puppies ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;

-- Create indexes for soft delete queries
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at);
CREATE INDEX IF NOT EXISTS idx_puppies_deleted_at ON puppies(deleted_at);
CREATE INDEX IF NOT EXISTS idx_inquiries_deleted_at ON inquiries(deleted_at);

