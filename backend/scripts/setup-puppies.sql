-- Setup script: Update admin role and insert puppies
-- Run this in PostgreSQL (pgAdmin or psql)

-- Step 1: Update or create admin user
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@test.com';
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@mullaifarm.com';

-- If no admin exists, insert one (password: admin123 - bcrypt hash)
-- You may need to generate the hash, but for now let's just update existing users

-- Step 2: Insert puppies with uploaded images/videos
INSERT INTO puppies (name, breed, age, price, description, image_url, video_url, available, created_at, updated_at, created_by, updated_by)
VALUES 
('Max', 'Golden Retriever', 4, 1200, 'Beautiful Golden Retriever puppy named Max, 4 months old. Healthy, vaccinated, and ready for a loving home! This adorable puppy has been well-cared for and is looking for a forever family.', 'http://localhost:8080/uploads/WhatsApp Image 2025-11-23 at 2.46.10 PM.jpeg', 'http://localhost:8080/uploads/WhatsApp Video 2025-11-23 at 2.45.46 PM.mp4', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'admin@test.com', 'admin@test.com'),

('Bella', 'Labrador Retriever', 3, 1500, 'Beautiful Labrador Retriever puppy named Bella, 3 months old. Healthy, vaccinated, and ready for a loving home! This adorable puppy has been well-cared for and is looking for a forever family.', 'http://localhost:8080/uploads/WhatsApp Image 2025-11-23 at 2.46.11 PM (1).jpeg', 'http://localhost:8080/uploads/WhatsApp Video 2025-11-23 at 2.46.08 PM.mp4', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'admin@test.com', 'admin@test.com'),

('Charlie', 'German Shepherd', 5, 1800, 'Beautiful German Shepherd puppy named Charlie, 5 months old. Healthy, vaccinated, and ready for a loving home! This adorable puppy has been well-cared for and is looking for a forever family.', 'http://localhost:8080/uploads/WhatsApp Image 2025-11-23 at 2.46.11 PM.jpeg', 'http://localhost:8080/uploads/WhatsApp Video 2025-11-23 at 2.46.09 PM.mp4', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'admin@test.com', 'admin@test.com')

ON CONFLICT DO NOTHING;

-- Verify
SELECT id, name, breed, age, price, image_url, video_url, available FROM puppies ORDER BY id DESC;

