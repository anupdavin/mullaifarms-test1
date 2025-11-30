-- Add support for multiple images and videos per puppy
-- Migration V7: Puppy Media Gallery

-- Create puppy_media table for multiple images and videos
CREATE TABLE IF NOT EXISTS puppy_media (
    id BIGSERIAL PRIMARY KEY,
    puppy_id BIGINT NOT NULL,
    media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('IMAGE', 'VIDEO')),
    url VARCHAR(1000) NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    file_size BIGINT,
    mime_type VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_media_puppy FOREIGN KEY (puppy_id) REFERENCES puppies(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_puppy_media_puppy_id ON puppy_media(puppy_id);
CREATE INDEX IF NOT EXISTS idx_puppy_media_type ON puppy_media(media_type);
CREATE INDEX IF NOT EXISTS idx_puppy_media_primary ON puppy_media(is_primary);
CREATE INDEX IF NOT EXISTS idx_puppy_media_order ON puppy_media(puppy_id, display_order);

-- Migrate existing image_url and video_url to puppy_media table
-- Only migrate if the URLs are not null
INSERT INTO puppy_media (puppy_id, media_type, url, display_order, is_primary)
SELECT id, 'IMAGE', image_url, 0, true
FROM puppies
WHERE image_url IS NOT NULL AND image_url != ''
ON CONFLICT DO NOTHING;

INSERT INTO puppy_media (puppy_id, media_type, url, display_order, is_primary)
SELECT id, 'VIDEO', video_url, 0, false
FROM puppies
WHERE video_url IS NOT NULL AND video_url != ''
ON CONFLICT DO NOTHING;

-- Add comment for documentation
COMMENT ON TABLE puppy_media IS 'Stores multiple images and videos for each puppy';
COMMENT ON COLUMN puppy_media.media_type IS 'Type of media: IMAGE or VIDEO';
COMMENT ON COLUMN puppy_media.is_primary IS 'Indicates if this is the primary/featured media';
COMMENT ON COLUMN puppy_media.display_order IS 'Order in which media should be displayed (0 = first)';
