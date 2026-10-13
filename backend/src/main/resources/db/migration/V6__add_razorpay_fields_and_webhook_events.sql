-- V6__add_razorpay_fields_and_webhook_events.sql
-- Add Razorpay integration columns, idempotency table, and audit indexes

-- 1. Add provider and refund tracking columns to payments (membership and subscription payments)
ALTER TABLE payments
    ADD COLUMN IF NOT EXISTS provider_order_id VARCHAR(150) NULL AFTER provider,
    ADD COLUMN IF NOT EXISTS provider_payment_id VARCHAR(150) NULL AFTER provider_order_id,
    ADD COLUMN IF NOT EXISTS provider_signature VARCHAR(255) NULL AFTER provider_payment_id,
    ADD COLUMN IF NOT EXISTS refund_amount DECIMAL(10,2) NULL AFTER completed_at,
    ADD COLUMN IF NOT EXISTS refund_status VARCHAR(30) NULL AFTER refund_amount,
    ADD COLUMN IF NOT EXISTS provider_refund_id VARCHAR(150) NULL AFTER refund_status,
    ADD COLUMN IF NOT EXISTS refund_reason VARCHAR(500) NULL AFTER provider_refund_id,
    ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMP NULL AFTER refund_reason,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER refunded_at;

CREATE INDEX idx_payments_provider_order ON payments(provider_order_id);
CREATE INDEX idx_payments_provider_payment ON payments(provider_payment_id);

-- 2. Add indexes to meetup_payments for provider lookup
CREATE INDEX idx_meetup_payments_provider_order ON meetup_payments(provider_order_id);
CREATE INDEX idx_meetup_payments_provider_payment ON meetup_payments(provider_payment_id);

-- 3. Add index on meetup_refunds for provider refund id
CREATE INDEX idx_meetup_refunds_provider_id ON meetup_refunds(provider_refund_id);

-- 4. Create Webhook Events Table for Idempotent Asynchronous Webhook Processing
CREATE TABLE IF NOT EXISTS webhook_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(150) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    provider VARCHAR(50) NOT NULL DEFAULT 'RAZORPAY',
    payload TEXT NULL,
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_webhook_events_type (event_type),
    INDEX idx_webhook_events_provider (provider)
) ENGINE=InnoDB;
