-- =============================================================================
-- CARLOS CLASSIC MOTORS — 1-Click Rebrand & Classic-Year Migration
-- Run this in Supabase Dashboard -> SQL Editor on an existing Supabase project.
-- Preserves all real client vehicles (is_sample = false), leads, and owner auth.
-- =============================================================================

-- 1. Allow classic car model years (1920 - 2035) in public.vehicles
ALTER TABLE public.vehicles DROP CONSTRAINT IF EXISTS vehicles_year_check;
ALTER TABLE public.vehicles
  ADD CONSTRAINT vehicles_year_check CHECK (year >= 1920 AND year <= 2035);

-- 2. Sync site_settings (id = 1) to CARLOS CLASSIC MOTORS
INSERT INTO public.site_settings (
  id,
  dealership_name,
  tagline,
  phone_display,
  phone_tel,
  whatsapp_number,
  email,
  social_handle,
  logo_url,
  hero_bg_url,
  hero_headline_line1,
  hero_headline_line2,
  hero_headline_line3_prefix,
  hero_headline_accent,
  hero_subtitle,
  hero_tagline_line,
  claim_verified_business_text,
  claim_verified_business_visible,
  claim_down_payments_text,
  claim_down_payments_visible,
  claim_fast_deals_text,
  claim_fast_deals_visible,
  claim_immediate_pickup_text,
  claim_immediate_pickup_visible,
  claim_easy_approval_text,
  claim_easy_approval_visible,
  claim_excellence_guaranteed_text,
  claim_excellence_guaranteed_visible,
  claim_warranty_text,
  claim_warranty_visible
) VALUES (
  1,
  'CARLOS CLASSIC MOTORS',
  'VINTAGE & MUSCLE CARS • NATIONWIDE',
  '+1 (227) 209-2682',
  '+12272092682',
  '12272092682',
  'carlosclassicmotors@gmail.com',
  '@carlosclassicmotors',
  '/images/carlos-logo.svg',
  '/images/carlos-hero-showroom.jpg',
  'LEGENDARY AMERICAN',
  'MUSCLE.',
  '',
  'DRIVE HISTORY.',
  'HANDPICKED RESTORED CLASSICS & AMERICAN MUSCLE CARS • NATIONWIDE ENCLOSED DELIVERY',
  'WhatsApp: +1 (227) 209-2682 • Send Us a DM for Details',
  'AMERICAN MUSCLE & COLLECTOR CLASSICS',
  true,
  'Down Payments from $1,500',
  true,
  'Certified Restorations',
  true,
  'Direct WhatsApp Support',
  true,
  'Nationwide Enclosed Delivery',
  true,
  'FINANCING AVAILABLE',
  true,
  'Certified Classic Restoration',
  true
)
ON CONFLICT (id) DO UPDATE SET
  dealership_name = EXCLUDED.dealership_name,
  tagline = EXCLUDED.tagline,
  phone_display = EXCLUDED.phone_display,
  phone_tel = EXCLUDED.phone_tel,
  whatsapp_number = EXCLUDED.whatsapp_number,
  email = EXCLUDED.email,
  social_handle = EXCLUDED.social_handle,
  logo_url = EXCLUDED.logo_url,
  hero_bg_url = EXCLUDED.hero_bg_url,
  hero_headline_line1 = EXCLUDED.hero_headline_line1,
  hero_headline_line2 = EXCLUDED.hero_headline_line2,
  hero_headline_line3_prefix = EXCLUDED.hero_headline_line3_prefix,
  hero_headline_accent = EXCLUDED.hero_headline_accent,
  hero_subtitle = EXCLUDED.hero_subtitle,
  hero_tagline_line = EXCLUDED.hero_tagline_line,
  claim_verified_business_text = EXCLUDED.claim_verified_business_text,
  claim_verified_business_visible = EXCLUDED.claim_verified_business_visible,
  claim_down_payments_text = EXCLUDED.claim_down_payments_text,
  claim_down_payments_visible = EXCLUDED.claim_down_payments_visible,
  claim_fast_deals_text = EXCLUDED.claim_fast_deals_text,
  claim_fast_deals_visible = EXCLUDED.claim_fast_deals_visible,
  claim_immediate_pickup_text = EXCLUDED.claim_immediate_pickup_text,
  claim_immediate_pickup_visible = EXCLUDED.claim_immediate_pickup_visible,
  claim_easy_approval_text = EXCLUDED.claim_easy_approval_text,
  claim_easy_approval_visible = EXCLUDED.claim_easy_approval_visible,
  claim_excellence_guaranteed_text = EXCLUDED.claim_excellence_guaranteed_text,
  claim_excellence_guaranteed_visible = EXCLUDED.claim_excellence_guaranteed_visible,
  claim_warranty_text = EXCLUDED.claim_warranty_text,
  claim_warranty_visible = EXCLUDED.claim_warranty_visible;

-- 3. Seed the 4 Collector Classic showcase cars ONLY if no real vehicles (is_sample = false) exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.vehicles WHERE is_sample = false LIMIT 1) THEN
    DELETE FROM public.vehicles WHERE is_sample = true;

    INSERT INTO public.vehicles (
      name, year, make, model, full_price, down_payment, monthly_payment, loan_term,
      specs_line, mileage, transmission, engine, drivetrain, exterior_color, interior_color,
      vin, images, is_featured, status, is_sample, sort_order
    ) VALUES
    (
      '1969 Dodge Charger R/T', 1969, 'Dodge', 'Charger R/T', 56000, 5500, 870, '60 Months',
      '440 Magnum V8 • Hidden Headlights • Showroom Restored', '41,280 mi (TMU)', '727 TorqueFlite Automatic', '440 cu in Magnum V8', 'RWD',
      'R4 Charger Red', 'Black Vinyl Bucket Seats', 'XS29L9B284190',
      ARRAY['/images/charger-1969.jpg'], true, 'available', true, 1
    ),
    (
      '1967 Shelby GT500', 1967, 'Shelby', 'GT500', 68000, 6500, 1050, '60 Months',
      '428 Police Interceptor V8 • Concours Spec', '29,650 mi (TMU)', '4-Speed Toploader Manual', '428 cu in Police Interceptor V8', 'RWD',
      'Brittany Silver / Le Mans Stripes', 'Black Deluxe Leather', '67402F2A01948',
      ARRAY['/images/shelby-1967.jpg'], true, 'available', true, 2
    ),
    (
      '1970 Plymouth Barracuda', 1970, 'Plymouth', 'Barracuda', 51000, 5000, 790, '60 Months',
      '383 Super Commando V8 • Resto-Mod Spec', '36,910 mi (TMU)', 'A-833 4-Speed Pistol-Grip Manual', '383 cu in Super Commando V8', 'RWD',
      'In-Violet Metallic Plum', 'Black High-Back Buckets', 'BS23N0B194022',
      ARRAY['/images/barracuda-1970.jpg'], true, 'available', true, 3
    ),
    (
      '1968 Chevrolet Impala SS', 1968, 'Chevrolet', 'Impala SS', 39000, 3500, 610, '60 Months',
      '327 V8 • Fastback Styling • Super Sport', '52,400 mi (TMU)', 'TH350 3-Speed Automatic', '327 cu in Turbo-Fire V8', 'RWD',
      'Tuxedo Black', 'Black Strato-Bucket Vinyl', '168878T142908',
      ARRAY['/images/impala-1968.jpg'], true, 'available', true, 4
    );
  END IF;
END $$;
