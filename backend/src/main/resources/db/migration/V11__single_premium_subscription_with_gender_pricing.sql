-- V11__single_premium_subscription_with_gender_pricing.sql
-- Consolidate to a single premium subscription model with gender-based pricing (Male: 499 INR, Female: 99 INR)

-- 1. Add female pricing columns to subscription_plans
ALTER TABLE subscription_plans
    ADD COLUMN IF NOT EXISTS female_monthly_price DECIMAL(10, 2) NOT NULL DEFAULT 99.00 AFTER monthly_price,
    ADD COLUMN IF NOT EXISTS female_annual_price DECIMAL(10, 2) NOT NULL DEFAULT 990.00 AFTER annual_price;

-- 2. Deactivate / Archive other paid tiers (PLUS, ELITE, Amoria Plus, etc.) so only ONE paid tier remains active and public
UPDATE subscription_plans
SET is_active = FALSE,
    is_public = FALSE
WHERE code IN ('PLUS', 'ELITE') 
   OR name LIKE '%Plus%' 
   OR name LIKE '%Elite%' 
   OR (code NOT IN ('FREE', 'PREMIUM'));

-- 3. Update the Free Tier (Complimentary)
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

-- 4. Update the Single Premium Tier (Let\'s Meet Premium) with ₹499 Male / ₹99 Female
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
    has_photo_shield = TRUE,
    has_read_receipts = TRUE,
    has_concierge_service = TRUE,
    has_priority_matching = TRUE,
    features = '["Unlimited daily curated introductions (Beyond Top 5)","Direct \\"Special Interest\\" notes before connecting","Priority compatibility engine calibration","Access to Photo Shield & private gallery requests","Unlimited real-life meeting proposals & community coordination","VIP concierge & priority customer support","Encrypted HD audio & video calls","Deep neural compatibility alignment"]'
WHERE code = 'PREMIUM';

-- 5. If PREMIUM row does not exist yet, insert it
INSERT INTO subscription_plans (
    code, name, description, monthly_price, annual_price, female_monthly_price, female_annual_price,
    duration_days, billing_cycle, max_daily_likes, max_daily_profiles, is_active, is_public,
    display_order, is_featured, has_photo_shield, has_read_receipts, has_concierge_service,
    has_priority_matching, features
)
SELECT 'PREMIUM', 'Let\'s Meet Premium', 'Elevated intentional membership with full privileges, direct letters, and priority matching',
       499.00, 4990.00, 99.00, 990.00, 30, 'MONTHLY', 9999, 9999, TRUE, TRUE, 1, TRUE, TRUE, TRUE, TRUE, TRUE,
       '["Unlimited daily curated introductions (Beyond Top 5)","Direct \\"Special Interest\\" notes before connecting","Priority compatibility engine calibration","Access to Photo Shield & private gallery requests","Unlimited real-life meeting proposals & community coordination","VIP concierge & priority customer support","Encrypted HD audio & video calls","Deep neural compatibility alignment"]'
WHERE NOT EXISTS (SELECT 1 FROM subscription_plans WHERE code = 'PREMIUM');
