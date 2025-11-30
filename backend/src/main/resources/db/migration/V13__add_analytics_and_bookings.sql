-- V13: Add analytics and booking tables for business intelligence and reservations
-- Created: 2025-11-30
-- Description: Adds analytics tracking and booking/reservation system

-- Analytics table for tracking user interactions
CREATE TABLE IF NOT EXISTS analytics (
    id BIGSERIAL PRIMARY KEY,
    puppy_id BIGINT,
    event_type VARCHAR(50) NOT NULL,
    user_ip VARCHAR(45),
    user_agent VARCHAR(500),
    session_id VARCHAR(100),
    metadata TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_analytics_puppy FOREIGN KEY (puppy_id) 
        REFERENCES puppies(id) ON DELETE CASCADE
);

-- Indexes for analytics performance
CREATE INDEX idx_analytics_puppy_id ON analytics(puppy_id);
CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);

-- Bookings table for puppy reservations
CREATE TABLE IF NOT EXISTS bookings (
    id BIGSERIAL PRIMARY KEY,
    puppy_id BIGINT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    booking_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    payment_id VARCHAR(100),
    payment_status VARCHAR(20) DEFAULT 'PENDING',
    expires_at TIMESTAMP NOT NULL,
    notes TEXT,
    confirmed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    version INTEGER DEFAULT 0,
    
    CONSTRAINT fk_bookings_puppy FOREIGN KEY (puppy_id) 
        REFERENCES puppies(id) ON DELETE CASCADE,
    CONSTRAINT chk_booking_amount CHECK (booking_amount >= 0),
    CONSTRAINT chk_booking_status CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('PENDING', 'PAID', 'REFUNDED'))
);

-- Indexes for bookings performance
CREATE INDEX idx_bookings_puppy_id ON bookings(puppy_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_customer_email ON bookings(customer_email);
CREATE INDEX idx_bookings_payment_id ON bookings(payment_id);
CREATE INDEX idx_bookings_expires_at ON bookings(expires_at);

-- Comments for documentation
COMMENT ON TABLE analytics IS 'Tracks user interactions for business intelligence';
COMMENT ON COLUMN analytics.event_type IS 'Event types: VIEW, VIDEO_PLAY, INQUIRY, WISHLIST_ADD, SHARE';
COMMENT ON TABLE bookings IS 'Puppy reservation/booking system with payment integration';
COMMENT ON COLUMN bookings.expires_at IS 'Bookings expire after 24 hours if not confirmed';
