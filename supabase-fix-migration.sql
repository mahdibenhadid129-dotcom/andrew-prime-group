-- =============================================================================
-- ANDREW PRIME GROUP — Incremental Migration & Showcase Restore Script
-- Run this in Supabase Dashboard -> SQL Editor if you already ran supabase-schema.sql.
-- =============================================================================

-- 1. Update default logo and hero cover in site_settings (only if still on old placeholders or empty)
UPDATE public.site_settings
SET
  logo_url = CASE
    WHEN logo_url IS NULL OR trim(logo_url) = '' OR logo_url = '/images/logo.jpg'
      THEN '/images/andrew-logo.png'
    ELSE logo_url
  END,
  hero_bg_url = CASE
    WHEN hero_bg_url IS NULL OR trim(hero_bg_url) = '' OR hero_bg_url = '/images/hero-showroom.svg'
      THEN '/images/hero-showroom.jpg'
    ELSE hero_bg_url
  END
WHERE id = 1;

-- 2. Ensure leads table supports full_name, name, phone, email, message, vehicle_title cleanly
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS vehicle_title text NULL;

-- Ensure anon INSERT-only policy on leads works cleanly without SELECT
DROP POLICY IF EXISTS "Public can submit leads" ON public.leads;
CREATE POLICY "Public can submit leads"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(full_name)) >= 2
    AND length(trim(phone)) >= 7
    AND length(trim(email)) >= 5
  );

-- 3. Re-seed the 8 realistic default showcase vehicles (is_sample = true)
--    ONLY when no real client vehicles (is_sample = false) exist yet.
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
      'Kia K5 Sport Sedan', 2022, 'Kia', 'K5', 5000, 500, 200, '24 Months',
      'Low Mileage • Fully Inspected', '42,150 mi', '8-Speed Automatic', '1.6L Turbo I4', 'FWD',
      'Wolf Gray Metallic', 'Black SynTex Sport', '5XXG64J29NG104821',
      ARRAY['/images/kia-k5.jpg'], true, 'available', true, 1
    ),
    (
      'Infiniti Q50 Luxury Sedan', 2020, 'Infiniti', 'Q50', 4500, 500, 190, '24 Months',
      'V6 Twin Turbo • Leather', '58,400 mi', '7-Speed Automatic', '3.0L V6 Twin-Turbo', 'RWD',
      'Dynamic Sunstone Blue', 'Graphite Leather', 'JN1EV7AP8LM203419',
      ARRAY['/images/infiniti-q50.svg'], true, 'available', true, 2
    ),
    (
      'Lexus IS 350 F-Sport', 2021, 'Lexus', 'IS 350', 4000, 400, 180, '24 Months',
      'F-Sport Trim • Sunroof • Reliable', '49,820 mi', '8-Speed Sport Direct-Shift', '3.5L V6 DOHC', 'RWD',
      'Ultra White Pearl', 'Circuit Red NuLuxe', 'JTHGZ1B24M5041928',
      ARRAY['/images/lexus-is350.svg'], true, 'available', true, 3
    ),
    (
      'Dodge Durango GT Sport', 2021, 'Dodge', 'Durango', 5000, 500, 220, '24 Months',
      'Blacktop Package • V6 Power', '54,110 mi', '8-Speed Automatic', '3.6L Pentastar V6', 'AWD',
      'DB Black Clearcoat', 'Black Leather / Suede', '1C4RDJDG7MC628194',
      ARRAY['/images/dodge-durango.svg'], true, 'available', true, 4
    ),
    (
      'Honda Accord Sport 2.0T', 2019, 'Honda', 'Accord', 3800, 250, 165, '24 Months',
      'Turbocharged • Apple CarPlay • Clean Title', '63,900 mi', '10-Speed Automatic', '2.0L Turbo I4', 'FWD',
      'Sonic Gray Metallic', 'Black Cloth / Leatherette', '1HGCV2F36KA019482',
      ARRAY['/images/honda-accord.jpg'], false, 'available', true, 5
    ),
    (
      'Toyota Camry XSE V6', 2019, 'Toyota', 'Camry', 3500, 300, 155, '24 Months',
      'Panoramic Roof • Red Leather • Inspected', '67,250 mi', '8-Speed Automatic', '3.5L V6', 'FWD',
      'Supersonic Red / Black Roof', 'Cockpit Red Leather', '4T1BZ1HK2KU028371',
      ARRAY['/images/toyota-camry.svg'], false, 'available', true, 6
    ),
    (
      'Ford Explorer XLT AWD', 2020, 'Ford', 'Explorer', 4800, 350, 210, '24 Months',
      '3rd Row Seating • AWD • Backup Camera', '61,300 mi', '10-Speed Automatic', '2.3L EcoBoost I4', 'AWD',
      'Magnetic Gray Metallic', 'Ebony ActiveX', '1FMSK8DH5LGB47201',
      ARRAY['/images/ford-explorer.svg'], false, 'available', true, 7
    ),
    (
      'BMW 330i M-Sport', 2021, 'BMW', '330i', 5500, 450, 230, '24 Months',
      'M-Sport Package • Navigation • Leather', '46,780 mi', '8-Speed Sport Automatic', '2.0L TwinPower Turbo', 'RWD',
      'Mineral Grey Metallic', 'Cognac Vernasca Leather', '3MW5R1J07M8B73915',
      ARRAY['/images/bmw-330i.svg'], false, 'available', true, 8
    );
  END IF;
END $$;
