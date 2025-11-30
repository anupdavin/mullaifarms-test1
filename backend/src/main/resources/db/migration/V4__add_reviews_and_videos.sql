-- Add reviews/testimonials table
CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    puppy_id BIGINT,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    image_url VARCHAR(500),
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    version INTEGER DEFAULT 0,
    deleted_at TIMESTAMP,
    CONSTRAINT fk_review_puppy FOREIGN KEY (puppy_id) REFERENCES puppies(id) ON DELETE SET NULL
);

-- Add video_url column to puppies table
ALTER TABLE puppies 
ADD COLUMN IF NOT EXISTS video_url VARCHAR(500);

-- Add background_image_url column to puppies table
ALTER TABLE puppies 
ADD COLUMN IF NOT EXISTS background_image_url VARCHAR(500);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reviews_puppy ON reviews(puppy_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_verified ON reviews(verified);

-- Insert sample reviews with South Indian names
INSERT INTO reviews (puppy_id, customer_name, customer_email, rating, comment, verified) 
SELECT 
    (SELECT id FROM puppies LIMIT 1),
    'Priya Lakshmi',
    'priya.lakshmi@example.com',
    5,
    'We were impressed by the little details that helped secure our decision to adopt Luna. The environment was clean and the puppies were happy and well trained. Staff were knowledgeable, friendly and attentive. It was a smooth and easy transaction.',
    true
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = 'Priya Lakshmi');

INSERT INTO reviews (puppy_id, customer_name, customer_email, rating, comment, verified) 
SELECT 
    (SELECT id FROM puppies LIMIT 1 OFFSET 1),
    'Arjun Reddy',
    'arjun.reddy@example.com',
    5,
    'The shop owners are incredibly helpful and genuinely care about the well-being of each dog. They took the time to answer all my questions and provided valuable insights to help me find the perfect furry companion.',
    true
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = 'Arjun Reddy');

INSERT INTO reviews (puppy_id, customer_name, customer_email, rating, comment, verified) 
SELECT 
    (SELECT id FROM puppies LIMIT 1 OFFSET 2),
    'Karthik Iyer',
    'karthik.iyer@example.com',
    5,
    'Friendly dogs - and their human handlers too. Incredibly knowledgeable, patient and always ready to help. Need advice? They''re just a message away. That''s how we ended up bringing one home with us!',
    true
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = 'Karthik Iyer');

INSERT INTO reviews (puppy_id, customer_name, customer_email, rating, comment, verified) 
SELECT 
    (SELECT id FROM puppies LIMIT 1 OFFSET 3),
    'Meera Nair',
    'meera.nair@example.com',
    5,
    'Had been looking for a cream dachshund for months until coming across MullaiFarm. Made a last minute appointment for viewing and brought home my furbaby in 2 hours! The staffs were very knowledgeable on the breeds and behaviour of the dogs.',
    true
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = 'Meera Nair');

INSERT INTO reviews (puppy_id, customer_name, customer_email, rating, comment, verified) 
SELECT 
    (SELECT id FROM puppies LIMIT 1 OFFSET 4),
    'Suresh Menon',
    'suresh.menon@example.com',
    5,
    'We got our ideal Coton De Tulear at MullaiFarm. The staff were welcoming and accommodating. The experience in getting our puppy was smooth and the staff are knowledgeable as they shared with us tips and advice in caring for the puppy.',
    true
WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = 'Suresh Menon');

