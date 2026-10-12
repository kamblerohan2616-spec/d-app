-- ============================================================================
-- Flyway Migration: V5__create_meetups_and_ticketing_tables.sql
-- Production-Ready Admin Meetups, Multi-Tier Paid Ticketing,
-- QR Verification, Attendee Management & Refund System
-- ============================================================================

-- 1. Meetup Categories Table
CREATE TABLE IF NOT EXISTS meetup_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'Compass',
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Pre-seed the 5 Core Meetup Categories
INSERT INTO meetup_categories (code, name, description, icon, display_order, is_active)
VALUES
    ('EXPLORE', 'City Explorer', 'City tours, café hopping, food trails, photography walks, and weekend outdoor exploration.', 'Compass', 1, TRUE),
    ('CONNECT', 'Common Interests', 'Books, fitness, music, photography, cinema, food tasting, and shared-interest hobby clubs.', 'Heart', 2, TRUE),
    ('GROW', 'Business & Networking', 'Entrepreneur and founder networking, freelancer circles, business collaborations, and career growth.', 'Briefcase', 3, TRUE),
    ('BELONG', 'Social & Friendship', 'New-to-city gatherings, weekend brunches, evening socials, and intentional small-group community connections.', 'Users', 4, TRUE),
    ('LEARN', 'Learning & Skills', 'Public speaking, communication workshops, creative labs, career roundtables, and expert-led masterclasses.', 'BookOpen', 5, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

-- 2. Meetups Master Table
CREATE TABLE IF NOT EXISTS meetups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    category_code VARCHAR(50) NOT NULL,
    subcategory VARCHAR(100) NULL,
    short_summary VARCHAR(500) NOT NULL,
    description LONGTEXT NOT NULL,
    cover_image_url VARCHAR(1000) NOT NULL,
    gallery_images TEXT NULL,
    agenda TEXT NULL,
    rules TEXT NULL,
    city VARCHAR(100) NOT NULL,
    venue_name VARCHAR(255) NOT NULL,
    venue_address VARCHAR(500) NOT NULL,
    map_link VARCHAR(1000) NULL,
    meeting_instructions TEXT NULL,
    start_date_time TIMESTAMP NOT NULL,
    end_date_time TIMESTAMP NOT NULL,
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
    registration_deadline TIMESTAMP NOT NULL,
    total_capacity INT NOT NULL,
    remaining_capacity INT NOT NULL,
    min_age INT NULL,
    max_age INT NULL,
    accessibility_info TEXT NULL,
    contact_info VARCHAR(255) NULL,
    cancellation_policy TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    published_at TIMESTAMP NULL,
    created_by BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_meetups_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_meetups_slug (slug),
    INDEX idx_meetups_category (category_code),
    INDEX idx_meetups_status (status),
    INDEX idx_meetups_city (city),
    INDEX idx_meetups_start_time (start_date_time)
) ENGINE=InnoDB;

-- 3. Meetup Ticket Types Table
CREATE TABLE IF NOT EXISTS meetup_ticket_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meetup_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NULL,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    total_quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    sales_start_time TIMESTAMP NULL,
    sales_end_time TIMESTAMP NULL,
    per_user_limit INT NOT NULL DEFAULT 5,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    tax_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ticket_types_meetup FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    INDEX idx_ticket_types_meetup (meetup_id),
    INDEX idx_ticket_types_active (is_active)
) ENGINE=InnoDB;

-- 4. Meetup Bookings Table
CREATE TABLE IF NOT EXISTS meetup_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    meetup_id BIGINT NOT NULL,
    ticket_type_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    subtotal_amount DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reservation_expires_at TIMESTAMP NULL,
    attendee_name VARCHAR(150) NULL,
    attendee_email VARCHAR(150) NULL,
    customer_notes VARCHAR(500) NULL,
    cancellation_reason VARCHAR(500) NULL,
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_meetup FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_ticket_type FOREIGN KEY (ticket_type_id) REFERENCES meetup_ticket_types(id) ON DELETE RESTRICT,
    INDEX idx_bookings_user (user_id),
    INDEX idx_bookings_meetup (meetup_id),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_reference (booking_reference)
) ENGINE=InnoDB;

-- 5. Meetup Payments Table
CREATE TABLE IF NOT EXISTS meetup_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_reference VARCHAR(100) NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    provider VARCHAR(50) NOT NULL DEFAULT 'RAZORPAY',
    provider_order_id VARCHAR(150) NULL,
    provider_payment_id VARCHAR(150) NULL,
    provider_signature VARCHAR(255) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    customer_reference VARCHAR(255) NULL,
    verified_at TIMESTAMP NULL,
    verified_by BIGINT NULL,
    failure_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_meetup_payments_booking FOREIGN KEY (booking_id) REFERENCES meetup_bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_meetup_payments_verified_by FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_meetup_payments_booking (booking_id),
    INDEX idx_meetup_payments_status (status)
) ENGINE=InnoDB;

-- 6. Meetup Tickets Table (Unique admission QR credentials)
CREATE TABLE IF NOT EXISTS meetup_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    booking_id BIGINT NOT NULL,
    meetup_id BIGINT NOT NULL,
    ticket_type_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    qr_payload VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'VALID',
    attendee_name VARCHAR(150) NOT NULL,
    attendee_email VARCHAR(150) NOT NULL,
    checked_in_at TIMESTAMP NULL,
    checked_in_by BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tickets_booking FOREIGN KEY (booking_id) REFERENCES meetup_bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_meetup FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_ticket_type FOREIGN KEY (ticket_type_id) REFERENCES meetup_ticket_types(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tickets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_checked_in_by FOREIGN KEY (checked_in_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_tickets_number (ticket_number),
    INDEX idx_tickets_qr (qr_payload),
    INDEX idx_tickets_meetup (meetup_id),
    INDEX idx_tickets_user (user_id),
    INDEX idx_tickets_status (status)
) ENGINE=InnoDB;

-- 7. Meetup Check-In Logs Table
CREATE TABLE IF NOT EXISTS meetup_check_in_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    meetup_id BIGINT NOT NULL,
    operator_user_id BIGINT NOT NULL,
    method VARCHAR(20) NOT NULL,
    status VARCHAR(30) NOT NULL,
    notes VARCHAR(255) NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_checkin_ticket FOREIGN KEY (ticket_id) REFERENCES meetup_tickets(id) ON DELETE CASCADE,
    CONSTRAINT fk_checkin_meetup FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    CONSTRAINT fk_checkin_operator FOREIGN KEY (operator_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_checkin_ticket (ticket_id),
    INDEX idx_checkin_meetup (meetup_id)
) ENGINE=InnoDB;

-- 8. Meetup Refunds Table
CREATE TABLE IF NOT EXISTS meetup_refunds (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_id BIGINT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    reason VARCHAR(500) NOT NULL,
    provider_refund_id VARCHAR(150) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    processed_by BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    CONSTRAINT fk_refunds_booking FOREIGN KEY (booking_id) REFERENCES meetup_bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_refunds_payment FOREIGN KEY (payment_id) REFERENCES meetup_payments(id) ON DELETE SET NULL,
    CONSTRAINT fk_refunds_processed_by FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_refunds_booking (booking_id)
) ENGINE=InnoDB;
