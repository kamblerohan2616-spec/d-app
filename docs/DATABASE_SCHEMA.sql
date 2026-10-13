-- ============================================================================
-- Let's Meet — INTENTIONAL DATING & COMMITTED RELATIONSHIPS
-- Normalized Relational Database Schema for MySQL 8.0
-- ============================================================================

CREATE DATABASE IF NOT EXISTS letsmeet_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE letsmeet_db;

-- 1. Roles & RBAC
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO roles (name, description) VALUES
('ROLE_USER', 'Standard Let's Meet platform member'),
('ROLE_ADMIN', 'Platform moderator with access to verification and safety queues'),
('ROLE_SUPER_ADMIN', 'Platform architect with system audit and financial controls');

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone_number VARCHAR(30) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    status ENUM('ACTIVE', 'SUSPENDED', 'BANNED', 'PENDING_VERIFICATION') DEFAULT 'ACTIVE',
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    identity_verified BOOLEAN DEFAULT FALSE,
    is_incognito BOOLEAN DEFAULT FALSE,
    photo_shield_enabled BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_status (status)
) ENGINE=InnoDB;

-- 3. User Roles Mapping
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. User Profiles (One-to-One with Users)
CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('FEMALE', 'MALE', 'NON_BINARY') NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    profession VARCHAR(150),
    company VARCHAR(150),
    education_level VARCHAR(100),
    university VARCHAR(150),
    height_cm INT,
    relationship_intention ENUM('MARRIAGE_1_2_YRS', 'COMMITTED_PARTNERSHIP', 'INTENTIONAL_LONG_TERM', 'CLEAR_HORIZON') NOT NULL,
    about_me TEXT,
    bio_headline VARCHAR(255),
    lifestyle_smoking ENUM('NEVER', 'SOMETIMES', 'REGULARLY') DEFAULT 'NEVER',
    lifestyle_drinking ENUM('NEVER', 'SOCIALLY', 'REGULARLY') DEFAULT 'SOCIALLY',
    lifestyle_exercise ENUM('DAILY', 'FEW_TIMES_WEEK', 'OCCASIONALLY') DEFAULT 'FEW_TIMES_WEEK',
    family_plans ENUM('WANTS_CHILDREN', 'HAS_AND_WANTS_MORE', 'DOES_NOT_WANT', 'OPEN_TO_DISCUSSION') DEFAULT 'OPEN_TO_DISCUSSION',
    profile_completion_score INT DEFAULT 20,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_profile_location (city, state),
    INDEX idx_profile_intention (relationship_intention)
) ENGINE=InnoDB;

-- 5. User Preferences (Discovery Filtering)
CREATE TABLE IF NOT EXISTS user_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    min_age INT DEFAULT 21,
    max_age INT DEFAULT 50,
    max_distance_km INT DEFAULT 50,
    preferred_intentions JSON,
    verified_only BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. User Photos
CREATE TABLE IF NOT EXISTS user_photos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    photo_url VARCHAR(1024) NOT NULL,
    thumbnail_url VARCHAR(1024),
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    moderation_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'APPROVED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_photos_user (user_id, is_primary)
) ENGINE=InnoDB;

-- 7. User Verifications
CREATE TABLE IF NOT EXISTS user_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    id_type ENUM('PASSPORT', 'DRIVERS_LICENSE', 'NATIONAL_ID') NOT NULL,
    id_hash VARCHAR(255) NOT NULL,
    selfie_liveness_score DECIMAL(5, 2) NOT NULL,
    review_status ENUM('PENDING', 'APPROVED', 'REJECTED', 'REQUEST_RETRY') DEFAULT 'PENDING',
    reviewed_by BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_verif_status (review_status)
) ENGINE=InnoDB;

-- 8. Interests & Categorized Tags
CREATE TABLE IF NOT EXISTS interests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_interests (
    user_id BIGINT NOT NULL,
    interest_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, interest_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (interest_id) REFERENCES interests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Likes, Passes & Special Interests
CREATE TABLE IF NOT EXISTS likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    action_type ENUM('LIKE', 'PASS', 'SPECIAL_INTEREST') NOT NULL,
    special_note TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_like_pair (sender_id, receiver_id),
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_likes_receiver (receiver_id, action_type)
) ENGINE=InnoDB;

-- 10. Mutual Matches
CREATE TABLE IF NOT EXISTS matches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_one_id BIGINT NOT NULL,
    user_two_id BIGINT NOT NULL,
    compatibility_score INT NOT NULL,
    compatibility_tier VARCHAR(100) DEFAULT 'Exceptional Resonance',
    is_active BOOLEAN DEFAULT TRUE,
    unmatched_by BIGINT NULL,
    unmatched_reason VARCHAR(255) NULL,
    matched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_match_pair (user_one_id, user_two_id),
    FOREIGN KEY (user_one_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user_two_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_matches_active (user_one_id, user_two_id, is_active)
) ENGINE=InnoDB;

-- 11. Conversational Messages & Attachments
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    match_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    message_type ENUM('TEXT', 'ICEBREAKER', 'IMAGE') DEFAULT 'TEXT',
    attachment_url VARCHAR(1024) NULL,
    attachment_caption VARCHAR(255) NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_messages_match (match_id, created_at)
) ENGINE=InnoDB;

-- 12. Safety Reports & Moderation
CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_id BIGINT NOT NULL,
    category ENUM('FAKE_PROFILE', 'HARASSMENT', 'SPAM', 'SCAM', 'INAPPROPRIATE_CONTENT', 'OTHER') NOT NULL,
    explanation TEXT NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
    status ENUM('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED') DEFAULT 'PENDING',
    resolved_by BIGINT NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_reports_status (status, severity)
) ENGINE=InnoDB;

-- 13. Blocks & Discretions
CREATE TABLE IF NOT EXISTS blocks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    blocker_id BIGINT NOT NULL,
    blocked_id BIGINT NOT NULL,
    reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_block_pair (blocker_id, blocked_id),
    FOREIGN KEY (blocker_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (blocked_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 14. Membership Tiers & Subscriptions
CREATE TABLE IF NOT EXISTS subscription_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    monthly_price DECIMAL(10, 2) NOT NULL,
    annual_price DECIMAL(10, 2) NOT NULL,
    max_daily_likes INT NOT NULL,
    has_photo_shield BOOLEAN DEFAULT TRUE,
    has_read_receipts BOOLEAN DEFAULT FALSE,
    has_concierge_service BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO subscription_plans (code, name, monthly_price, annual_price, max_daily_likes, has_read_receipts, has_concierge_service) VALUES
('FREE', 'The Explorer', 0.00, 0.00, 5, FALSE, FALSE),
('PLUS', 'Intentional', 29.00, 290.00, 25, TRUE, FALSE),
('PREMIUM', 'Concierge Match', 59.00, 590.00, 9999, TRUE, TRUE),
('ELITE', 'Private Salon', 149.00, 1490.00, 9999, TRUE, TRUE);

CREATE TABLE IF NOT EXISTS subscriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    status ENUM('ACTIVE', 'EXPIRED', 'CANCELLED') DEFAULT 'ACTIVE',
    current_period_start TIMESTAMP NOT NULL,
    current_period_end TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(id)
) ENGINE=InnoDB;

-- 15. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_entity VARCHAR(100) NOT NULL,
    target_id BIGINT NOT NULL,
    change_summary TEXT NOT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_time (created_at)
) ENGINE=InnoDB;

-- 16. Daily Introductions (Curated Top-5 with 5-Pillar Breakdown)
CREATE TABLE IF NOT EXISTS daily_introductions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    candidate_user_id BIGINT NOT NULL,
    recommendation_date DATE NOT NULL,
    compatibility_score INT NOT NULL,
    compatibility_label VARCHAR(64),
    why_connect VARCHAR(1000),
    distance_km INT,
    rank_order INT NOT NULL,
    relationship_intentions INT NULL,
    core_values_family INT NULL,
    lifestyle_pillar INT NULL,
    interests_score INT NULL,
    proximity_score INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_candidate_date UNIQUE (user_id, candidate_user_id, recommendation_date),
    INDEX idx_daily_user_date (user_id, recommendation_date),
    INDEX idx_daily_candidate (candidate_user_id)
) ENGINE=InnoDB;

-- 17. Phone OTP Authentications
CREATE TABLE IF NOT EXISTS phone_otps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    phone_number VARCHAR(30) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    attempts INT DEFAULT 0,
    expires_at TIMESTAMP NOT NULL,
    last_sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_otp_phone (phone_number)
) ENGINE=InnoDB;

-- 18. Human Matchmaker Requests
CREATE TABLE IF NOT EXISTS matchmaker_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    matchmaker_id BIGINT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    preferences_summary TEXT NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_mm_req_user (user_id),
    INDEX idx_mm_req_status (status)
) ENGINE=InnoDB;

-- 19. Human Matchmaker Recommendations
CREATE TABLE IF NOT EXISTS matchmaker_recommendations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    matchmaker_id BIGINT NOT NULL,
    compatibility_score INT NULL,
    reason VARCHAR(500) NOT NULL,
    matchmaker_note TEXT NULL,
    private_note TEXT NULL,
    status VARCHAR(50) DEFAULT 'RECOMMENDED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_mm_rec_user (user_id),
    INDEX idx_mm_rec_status (status)
) ENGINE=InnoDB;

-- 20. Moderation Audit Logs
CREATE TABLE IF NOT EXISTS moderation_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    target_type VARCHAR(50) NOT NULL,
    target_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,
    reason TEXT NULL,
    admin_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_mod_target (target_type, target_id)
) ENGINE=InnoDB;
