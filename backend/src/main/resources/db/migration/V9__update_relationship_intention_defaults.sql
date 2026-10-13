-- V9__update_relationship_intention_defaults.sql
-- Expand relationship_intention column to accommodate all Let's Meet connection intentions
-- and set default to FRIENDSHIP_SOCIAL

ALTER TABLE user_profiles 
    MODIFY COLUMN relationship_intention VARCHAR(64) NOT NULL DEFAULT 'FRIENDSHIP_SOCIAL';

ALTER TABLE user_preferences 
    MODIFY COLUMN relationship_intention VARCHAR(64) NULL;
