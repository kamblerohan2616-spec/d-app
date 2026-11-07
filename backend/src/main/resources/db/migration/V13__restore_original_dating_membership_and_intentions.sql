-- V13__restore_original_dating_membership_and_intentions.sql
-- Restores original dating platform membership plans and pricing (Male: 499 INR, Female: 99 INR)

-- 1. Restore Let's Meet Premium Tier
UPDATE subscription_plans
SET name = 'Let\'s Meet Premium',
    description = 'Elevated intentional membership with full privileges, direct letters, and priority matching',
    monthly_price = 499.00,
    annual_price = 4990.00,
    female_monthly_price = 99.00,
    female_annual_price = 990.00,
    is_active = TRUE,
    is_public = TRUE,
    display_order = 1,
    is_featured = TRUE,
    duration_days = 30,
    max_daily_profiles = 9999,
    max_daily_likes = 9999,
    features = '["Unlimited daily curated candidate dossiers","Full 5-pillar compatibility & values analysis","Direct letters with connection requests","Access to verified member gallery & photo shield unlock","Priority RSVP for real-world meetups & experiences","Exclusive concierge & AI matchmaking guidance"]'
WHERE code = 'PREMIUM';

-- 2. Restore Free Tier
UPDATE subscription_plans
SET name = 'Free Tier',
    description = 'Essential intentional discovery & connection',
    monthly_price = 0.00,
    annual_price = 0.00,
    female_monthly_price = 0.00,
    female_annual_price = 0.00,
    is_active = TRUE,
    is_public = TRUE,
    display_order = 0,
    is_featured = FALSE,
    duration_days = 3650,
    max_daily_profiles = 5,
    features = '["5 daily curated introductions","Standard matching algorithm","Community meetups browsing"]'
WHERE code = 'FREE';

