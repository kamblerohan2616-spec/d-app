-- Flyway Migration: Add 5-pillar compatibility scores to daily_introductions
-- Safe nullable additions preserving all existing records

ALTER TABLE daily_introductions
    ADD COLUMN IF NOT EXISTS relationship_intentions INT NULL,
    ADD COLUMN IF NOT EXISTS core_values_family INT NULL,
    ADD COLUMN IF NOT EXISTS lifestyle_pillar INT NULL,
    ADD COLUMN IF NOT EXISTS interests_score INT NULL,
    ADD COLUMN IF NOT EXISTS proximity_score INT NULL;
