-- ============================================================================
-- Flyway Migration: V3__allow_null_compatibility_scores.sql
-- Allow nullable compatibility scores for honest, truthful compatibility scoring
-- ============================================================================

ALTER TABLE daily_introductions MODIFY COLUMN compatibility_score INT NULL;
