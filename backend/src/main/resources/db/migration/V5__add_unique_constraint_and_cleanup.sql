-- Migration to add unique constraint on puppy names and clean up duplicates
-- This fixes CRITICAL FAILURE #1: Duplicate Puppies

-- Step 1: Remove duplicate puppies (keep the one with the lowest ID)
DELETE FROM puppies 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM puppies 
    GROUP BY LOWER(TRIM(name))
);

-- Step 2: Add unique constraint on name (case-insensitive)
-- Note: PostgreSQL doesn't support case-insensitive unique constraints directly
-- So we'll add a unique index on lowercased name
CREATE UNIQUE INDEX IF NOT EXISTS idx_puppies_name_unique ON puppies(LOWER(TRIM(name)));

-- Step 3: Fix any puppies with age > 12 months (set to max 12)
UPDATE puppies 
SET age = 12 
WHERE age > 12;

-- Step 4: Add check constraint to prevent future invalid ages
ALTER TABLE puppies 
ADD CONSTRAINT chk_puppy_age CHECK (age >= 1 AND age <= 12);


