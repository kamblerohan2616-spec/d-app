-- V12__uniform_pricing_and_clean_community_membership.sql
-- Establishes 100% uniform pricing across all genders and compliance-aligned community membership

-- 1. Standardize PREMIUM plan to uniform pricing (₹499/mo, ₹4990/yr) with community features
UPDATE subscription_plans
SET name = 'Let\'s Meet Pro Pass',
    description = 'All-access community membership with unlimited meetup passes, verified networking directory, and priority reservations',
    monthly_price = 499.00,
    annual_price = 4990.00,
    female_monthly_price = 499.00,
    female_annual_price = 4990.00,
    is_active = TRUE,
    is_public = TRUE,
    display_order = 1,
    is_featured = TRUE,
    duration_days = 30,
    max_daily_profiles = 9999,
    max_daily_likes = 9999,
    features = '["Unlimited community meetup & event registrations","Full access to verified member directory","Priority RSVP & early bird passes","Direct coffee chat & collaboration requests","Access to curated professional workshops","Exclusive community host privileges"]'
WHERE code = 'PREMIUM';

-- 2. Update Free Community Pass
UPDATE subscription_plans
SET name = 'Free Community Pass',
    description = 'Essential community discovery & meetup browsing',
    monthly_price = 0.00,
    annual_price = 0.00,
    female_monthly_price = 0.00,
    female_annual_price = 0.00,
    is_active = TRUE,
    is_public = TRUE,
    display_order = 0,
    is_featured = FALSE,
    duration_days = 3650,
    max_daily_profiles = 10,
    features = '["Standard community directory browsing","Access to free community meetups","Public meetup calendar access"]'
WHERE code = 'FREE';

-- 3. Archive any other legacy plans
UPDATE subscription_plans
SET is_active = FALSE,
    is_public = FALSE
WHERE code NOT IN ('FREE', 'PREMIUM');

-- 4. Clean up any legacy dating relationship intentions in user_profiles to community defaults
UPDATE user_profiles
SET relationship_intention = 'COMMUNITY_LOCAL'
WHERE relationship_intention IN ('CASUAL', 'DATING_TO_MARRY', 'CLEAR_HORIZON') OR relationship_intention IS NULL;
