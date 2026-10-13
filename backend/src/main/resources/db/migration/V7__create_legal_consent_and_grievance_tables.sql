-- ============================================================================
-- Flyway Migration: V7__create_legal_consent_and_grievance_tables.sql
-- Production Legal Compliance, Consent Auditing, Grievance Redressal (IT Rules 2021)
-- and Data Principal Privacy Requests (DPDP Act 2023)
-- ============================================================================

-- 1. Add policy tracking columns to users table
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS policy_version VARCHAR(20) DEFAULT '1.0.0',
    ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP NULL,
    ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMP NULL;

-- 2. User Consents Table (Auditable Record of Affirmative Legal Consents)
CREATE TABLE IF NOT EXISTS user_consents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    policy_type VARCHAR(50) NOT NULL,
    policy_version VARCHAR(20) NOT NULL DEFAULT '1.0.0',
    is_consented BOOLEAN NOT NULL DEFAULT TRUE,
    consented_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    withdrawn_at TIMESTAMP NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(500) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_consents_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_consents_user (user_id),
    INDEX idx_user_consents_type (policy_type),
    INDEX idx_user_consents_consented (is_consented)
) ENGINE=InnoDB;

-- 3. Grievance Tickets Table (Indian IT Intermediary Rules 2021 Rule 3(2) Mechanism)
CREATE TABLE IF NOT EXISTS grievance_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NULL,
    complainant_name VARCHAR(100) NOT NULL,
    complainant_email VARCHAR(150) NOT NULL,
    complainant_phone VARCHAR(30) NULL,
    category VARCHAR(50) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    reported_user_id BIGINT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'RECEIVED',
    acknowledged_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    resolution_summary LONGTEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_grievance_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_grievance_reported_user FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_grievance_status (status),
    INDEX idx_grievance_email (complainant_email),
    INDEX idx_grievance_created (created_at)
) ENGINE=InnoDB;

-- 4. Privacy Requests Table (DPDP Act 2023 Data Principal Rights: Access, Correction, Erasure)
CREATE TABLE IF NOT EXISTS privacy_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_number VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NULL,
    email VARCHAR(150) NOT NULL,
    request_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    details TEXT NULL,
    processed_at TIMESTAMP NULL,
    resolution_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_privacy_req_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_privacy_req_status (status),
    INDEX idx_privacy_req_email (email)
) ENGINE=InnoDB;
