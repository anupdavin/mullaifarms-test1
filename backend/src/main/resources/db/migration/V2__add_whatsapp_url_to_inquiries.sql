-- Add whatsapp_url column to inquiries table
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS whatsapp_url VARCHAR(1000);

