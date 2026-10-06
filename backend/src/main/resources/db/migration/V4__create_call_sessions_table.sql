-- ============================================================================
-- Flyway Migration: V4__create_call_sessions_table.sql
-- Production-Ready Audio & Video Calling Sessions Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS call_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    call_uuid VARCHAR(36) NOT NULL UNIQUE,
    match_id BIGINT NOT NULL,
    caller_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    call_type VARCHAR(20) NOT NULL,
    status VARCHAR(30) NOT NULL,
    started_at TIMESTAMP NULL,
    accepted_at TIMESTAMP NULL,
    connected_at TIMESTAMP NULL,
    ended_at TIMESTAMP NULL,
    ended_by BIGINT NULL,
    duration_seconds INT DEFAULT 0,
    failure_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_call_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    CONSTRAINT fk_call_caller FOREIGN KEY (caller_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_call_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_call_ended_by FOREIGN KEY (ended_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_call_uuid (call_uuid),
    INDEX idx_call_match_created (match_id, created_at),
    INDEX idx_call_caller_status (caller_id, status),
    INDEX idx_call_receiver_status (receiver_id, status),
    INDEX idx_call_status (status)
) ENGINE=InnoDB;

-- Allow CALL in message_type enum for conversation call history
ALTER TABLE messages MODIFY COLUMN message_type ENUM('TEXT', 'ICEBREAKER', 'IMAGE', 'CALL') DEFAULT 'TEXT';

