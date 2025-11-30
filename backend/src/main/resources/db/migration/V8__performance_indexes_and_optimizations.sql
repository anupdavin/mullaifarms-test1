-- MullaiFarm Database Performance Optimization
-- Version 8: Performance indexes and query optimizations

-- Additional indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_puppies_breed ON puppies(breed);
CREATE INDEX IF NOT EXISTS idx_puppies_price ON puppies(price);
CREATE INDEX IF NOT EXISTS idx_puppies_age ON puppies(age);
CREATE INDEX IF NOT EXISTS idx_puppies_created_at ON puppies(created_at DESC);

-- Composite index for common filter combinations (breed + available)
CREATE INDEX IF NOT EXISTS idx_puppies_breed_available ON puppies(breed, available) WHERE available = true;

-- Composite index for price range queries
CREATE INDEX IF NOT EXISTS idx_puppies_price_available ON puppies(price, available) WHERE available = true;

-- Index for inquiries by email (for customer lookup)
CREATE INDEX IF NOT EXISTS idx_inquiries_email ON inquiries(email);

-- Index for inquiries by status and date (for admin dashboard)
CREATE INDEX IF NOT EXISTS idx_inquiries_status_created ON inquiries(status, created_at DESC);

-- Index for reviews by puppy and verified status
CREATE INDEX IF NOT EXISTS idx_reviews_puppy_verified ON reviews(puppy_id, verified) WHERE verified = true;

-- Index for reviews by rating (for analytics)
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- Optimize existing indexes
-- Analyze tables for query planner
ANALYZE puppies;
ANALYZE inquiries;
ANALYZE reviews;
ANALYZE users;

-- Add check constraints for data integrity
ALTER TABLE puppies 
  ADD CONSTRAINT chk_puppies_price_positive CHECK (price > 0),
  ADD CONSTRAINT chk_puppies_age_valid CHECK (age >= 1 AND age <= 24);

ALTER TABLE reviews
  ADD CONSTRAINT chk_reviews_rating_valid CHECK (rating >= 1 AND rating <= 5);

-- Add comments for documentation
COMMENT ON INDEX idx_puppies_breed IS 'Index for filtering puppies by breed';
COMMENT ON INDEX idx_puppies_price IS 'Index for price range queries';
COMMENT ON INDEX idx_puppies_breed_available IS 'Composite index for breed + availability filtering';
COMMENT ON INDEX idx_puppies_price_available IS 'Composite index for price range + availability filtering';

