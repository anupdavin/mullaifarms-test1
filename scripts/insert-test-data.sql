-- Insert test users (password is 'password123' hashed with BCrypt)
INSERT INTO users (email, password, name, role) VALUES 
('admin@mullaifarm.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin User', 'ADMIN'),
('john@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'John Doe', 'USER'),
('jane@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Jane Smith', 'USER')
ON CONFLICT (email) DO NOTHING;

-- Insert test tenant
INSERT INTO tenants (subdomain, name, email, phone, active) VALUES 
('mullaifarm', 'MullaiFarm', 'info@mullaifarm.com', '+1234567890', true)
ON CONFLICT (subdomain) DO NOTHING;

-- Insert test puppies
INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Max', 'Golden Retriever', 3, 1500.00, 
    'Friendly and playful golden retriever. Great with kids and families. Fully vaccinated and health checked.', 
    'https://images.unsplash.com/photo-1633722715465-d50c5c25159b?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Max');

INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Bella', 'Labrador Retriever', 2, 1200.00, 
    'Energetic and loving labrador. Perfect for active families. Very social and well-trained.', 
    'https://images.unsplash.com/photo-1551717743-49959800b1f6?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Bella');

INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Charlie', 'German Shepherd', 4, 1800.00, 
    'Loyal and protective German Shepherd. Excellent guard dog. Trained in basic commands.', 
    'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Charlie');

INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Luna', 'Siberian Husky', 1, 2000.00, 
    'Beautiful husky with striking blue eyes. High energy and playful. Perfect for active owners.', 
    'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Luna');

INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Rocky', 'Bulldog', 2, 1600.00, 
    'Gentle and calm bulldog. Great companion dog. Low maintenance and friendly.', 
    'https://images.unsplash.com/photo-1520087619250-584a0ab0faa5?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Rocky');

INSERT INTO puppies (name, breed, age, price, description, image_url, available, tenant_id) 
SELECT 
    'Daisy', 'Beagle', 1, 1100.00, 
    'Curious and friendly beagle. Great with children. Very playful and energetic.', 
    'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400', 
    true, 
    (SELECT id FROM tenants WHERE subdomain = 'mullaifarm' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM puppies WHERE name = 'Daisy');

SELECT 'Test data inserted successfully!' as status;

