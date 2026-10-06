-- ============================================================================
-- Flyway Migration: V2__second_chance_privacy_matchmaker_otp.sql
-- Second-Chance / Remarriage Profile Fields, Privacy Center,
-- Matchmaker System, Phone OTP Auth, and Moderation Logs
-- Safe nullable additions preserving all existing records
-- ============================================================================

-- 1. Second-Chance / Remarriage fields on user_profiles
ALTER TABLE user_profiles
    ADD COLUMN IF NOT EXISTS marital_status VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS children_status VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS children_count INT NULL,
    ADD COLUMN IF NOT EXISTS children_living_arrangement VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS custody_arrangement VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS coparenting_status VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS future_children_preference VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS remarriage_timeline VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS blended_family_readiness VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS family_acceptance VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS previous_relationship_boundaries TEXT NULL,
    ADD COLUMN IF NOT EXISTS non_negotiables TEXT NULL,
    ADD COLUMN IF NOT EXISTS religion VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS community VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS mother_tongue VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS family_children_privacy VARCHAR(50) DEFAULT 'PUBLIC',
    ADD COLUMN IF NOT EXISTS remarriage_privacy VARCHAR(50) DEFAULT 'PUBLIC';

-- 2. Advanced filters & Privacy Center fields on user_preferences
ALTER TABLE user_preferences
    ADD COLUMN IF NOT EXISTS preferred_marital_status VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS preferred_children_status VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS preferred_wants_children VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS preferred_remarriage_timeline VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS preferred_religion VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS preferred_community VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS preferred_mother_tongue VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS profile_visibility VARCHAR(50) DEFAULT 'EVERYONE',
    ADD COLUMN IF NOT EXISTS hide_online_status BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hide_last_active BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hide_distance BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hide_age BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS hide_profession BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS message_permission VARCHAR(50) DEFAULT 'EVERYONE',
    ADD COLUMN IF NOT EXISTS read_receipts_enabled BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS typing_indicators_enabled BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS visitor_tracking_enabled BOOLEAN DEFAULT TRUE;

-- 3. Phone OTP Verification table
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

-- 4. Human Matchmaker Requests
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

-- 5. Human Matchmaker Recommendations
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

-- 6. Moderation Actions Audit Trail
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
