-- V8__admin_plan_management_and_audit.sql
-- Add configurable plan management fields, display ordering, features list, and indexing

ALTER TABLE subscription_plans
    ADD COLUMN IF NOT EXISTS description VARCHAR(500) NULL AFTER name,
    ADD COLUMN IF NOT EXISTS duration_days INT NOT NULL DEFAULT 30 AFTER annual_price,
    ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(50) NOT NULL DEFAULT 'MONTHLY' AFTER duration_days,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE AFTER max_daily_likes,
    ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT TRUE AFTER is_active,
    ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0 AFTER is_public,
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE AFTER display_order,
    ADD COLUMN IF NOT EXISTS features TEXT NULL AFTER is_featured,
    ADD COLUMN IF NOT EXISTS max_daily_profiles INT NOT NULL DEFAULT 20 AFTER features,
    ADD COLUMN IF NOT EXISTS has_priority_matching BOOLEAN NOT NULL DEFAULT FALSE AFTER max_daily_profiles,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Create performance index for public & active plans query ordered by display_order
CREATE INDEX idx_sub_plans_active_public ON subscription_plans(is_active, is_public, display_order);

-- Populate enhanced metadata for default seeded tiers if existing
UPDATE subscription_plans
SET description = 'Essential intentional discovery & connection',
    display_order = 0,
    is_featured = FALSE,
    features = '["5 daily curated introductions","Standard matching algorithm","Community meetups browsing"]',
    duration_days = 3650,
    max_daily_profiles = 5
WHERE code = 'FREE';

UPDATE subscription_plans
SET description = 'Expanded daily dossiers, read receipts & priority filters',
    display_order = 1,
    is_featured = FALSE,
    features = '["15 daily curated introductions","Read receipts on messages","Photo Shield protection","Priority customer support"]',
    duration_days = 30,
    max_daily_profiles = 15
WHERE code = 'PLUS';

UPDATE subscription_plans
SET description = 'Unlimited dossiers, travel passport & priority concierge',
    display_order = 2,
    is_featured = TRUE,
    features = '["Unlimited daily introductions","Direct Special Interest notes","Priority compatibility engine","Concierge support & travel pass","Discounted meetup tickets"]',
    duration_days = 30,
    max_daily_profiles = 9999
WHERE code = 'PREMIUM';

UPDATE subscription_plans
SET description = 'Bespoke human matchmaking & curated quarterly introductions',
    display_order = 3,
    is_featured = FALSE,
    features = '["Dedicated personal matchmaker","Bespoke human candidate vetting","VIP access to all flagship meetups","Direct concierge line","Maximum privacy & photo shield"]',
    duration_days = 30,
    max_daily_profiles = 9999
WHERE code = 'ELITE';
