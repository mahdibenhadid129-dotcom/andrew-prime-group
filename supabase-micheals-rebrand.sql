-- =============================================================================
-- MICHEAL'S AUTO SALES — 1-Click Rebrand Migration for Existing Supabase DB
-- Run this in Supabase Dashboard -> SQL Editor to sync site_settings & sample cars.
-- All real client vehicles (is_sample = false), leads, and owner auth stay intact.
-- =============================================================================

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
  'MICHEAL''S AUTO SALES',
  'AFFORDABLE USED CARS • EASY FINANCING',
  '+1 (332) 270-7352',
  '+13322707352',
  '13322707352',
  'michealsautosales@gmail.com',
  '@micheals.auto.sal4',
  '/images/micheals-logo.svg',
  '/images/micheals-hero-showroom.jpg',
  'AFFORDABLE',
  'CARS.',
  'DRIVE',
  'TODAY.',
  'QUALITY PRE-OWNED VEHICLES • LOW DOWN PAYMENTS FROM $300',
  'WhatsApp / Text: +1 (332) 270-7352',
  'LIMITED BUDGET FRIENDLY',
  true,
  'Down Payments Starting at $300',
  true,
  'Fast & Transparent Deals',
  true,
  'Ready for Immediate Pickup',
  true,
  'Easy Approval',
  true,
  'Easy Financing',
  true,
  'Clean Title • Ready to Drive',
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

-- Refresh sample vehicles ONLY if no real vehicles (is_sample = false) exist yet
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
      '2016 Honda Accord Sport', 2016, 'Honda', 'Accord Sport', 3500, 300, 160, '24 Months',
      'Sport Trim • Low Mileage', '68,400 mi', 'CVT Automatic w/ Paddle Shifters', '2.4L i-VTEC 4-Cyl', 'FWD',
      'San Marino Red', 'Black Sport Cloth / Leatherette', '1HGCR2F54GA148290',
      ARRAY['/images/honda-accord-2016.jpg'], true, 'available', true, 1
    ),
    (
      'GMC Sierra 2500 HD', 2018, 'GMC', 'Sierra 2500 HD', 10000, 500, 380, '36 Months',
      'Crew Cab • Heavy Duty V8', '84,200 mi', '6-Speed Heavy-Duty Automatic', '6.0L Vortec V8', '4WD',
      'Summit White', 'Jet Black Cloth', '1GT12REG8JF219405',
      ARRAY['/images/gmc-sierra-2500hd.jpg'], true, 'available', true, 2
    ),
    (
      'Toyota Tundra CrewMax', 2017, 'Toyota', 'Tundra CrewMax', 5000, 500, 210, '24 Months',
      'V8 Performance • Reliable Pickup', '91,650 mi', '6-Speed Automatic', '5.7L i-FORCE V8', '4WD',
      'Silver Sky Metallic', 'Graphite Fabric', '5TFDY5F16HX603812',
      ARRAY['/images/toyota-tundra-crewmax.jpg'], true, 'available', true, 3
    ),
    (
      '2015 Dodge Charger', 2015, 'Dodge', 'Charger', 3000, 800, 140, '24 Months',
      'Sport Sedan • Clean & Ready', '79,300 mi', '8-Speed Automatic', '3.6L Pentastar V6', 'RWD',
      'Granite Crystal Metallic', 'Black Sport Cloth', '2C3CDXBG7FH742198',
      ARRAY['/images/dodge-charger-2015.jpg'], true, 'available', true, 4
    );
  END IF;
END $$;
