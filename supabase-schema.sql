-- =============================================================================
-- ANDREW PRIME GROUP — Complete Production Supabase Schema, Grants & RLS
-- =============================================================================
--
-- BEFORE RUNNING THIS FILE:
-- 1. Create your single owner account in Supabase Dashboard:
--      Authentication -> Users -> Add user -> Create new user (email + password)
--    Also disable public sign-ups in:
--      Authentication -> Providers -> Email -> Disable "Enable Email Signup"
--      (or Authentication -> Settings -> Disable "Allow new users to sign up")
-- 2. Copy the Owner's User UID (UUID) from Authentication -> Users.
-- 3. Paste that UUID into the OWNER_USER_ID line right below (replace PASTE_OWNER_USER_ID_HERE).
-- 4. Run this entire script in Supabase Dashboard -> SQL Editor.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. OWNER IDENTITY CHECK FUNCTION (STRICT SINGLE-OWNER RLS)
-- =============================================================================
-- >>> PASTE YOUR OWNER USER UUID ON THE LINE BELOW <<<
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (select auth.uid()) IS NOT NULL
    AND (select auth.uid())::text = 'PASTE_OWNER_USER_ID_HERE'; -- <-- PASTE OWNER USER UUID HERE
$$;

REVOKE ALL ON FUNCTION public.is_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_owner() TO anon, authenticated;

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated;

-- =============================================================================
-- 2. TABLES
-- =============================================================================

-- 2A. SITE SETTINGS (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  dealership_name text NOT NULL DEFAULT 'ANDREW PRIME GROUP',
  tagline text NOT NULL DEFAULT 'EXCELLENCE & INTEGRITY • EST. USA',
  phone_display text NOT NULL DEFAULT '+1 (469) 576-6154',
  phone_tel text NOT NULL DEFAULT '+14695766154',
  whatsapp_number text NOT NULL DEFAULT '14695766154',
  email text NOT NULL DEFAULT 'andrewprimegroup@gmail.com',
  social_handle text NOT NULL DEFAULT '@andrewprimegroup',
  logo_url text NOT NULL DEFAULT '/images/andrew-logo.png',
  hero_bg_url text NOT NULL DEFAULT '/images/hero-showroom.jpg',

  -- Editable hero copy
  hero_headline_line1 text NOT NULL DEFAULT 'EXCELLENCE &',
  hero_headline_line2 text NOT NULL DEFAULT 'INTEGRITY.',
  hero_headline_line3_prefix text NOT NULL DEFAULT 'DRIVE',
  hero_headline_accent text NOT NULL DEFAULT 'TODAY.',
  hero_subtitle text NOT NULL DEFAULT 'QUALITY PRE-OWNED VEHICLES • LOW DOWN PAYMENTS FROM $250',
  hero_tagline_line text NOT NULL DEFAULT 'WhatsApp / Call / Text',

  -- Individually editable and hideable hero & trust claims
  claim_verified_business_text text NOT NULL DEFAULT 'VERIFIED BUSINESS',
  claim_verified_business_visible boolean NOT NULL DEFAULT true,

  claim_down_payments_text text NOT NULL DEFAULT 'Down Payments Starting at $250',
  claim_down_payments_visible boolean NOT NULL DEFAULT true,

  claim_fast_deals_text text NOT NULL DEFAULT 'Fast & Transparent Deals',
  claim_fast_deals_visible boolean NOT NULL DEFAULT true,

  claim_immediate_pickup_text text NOT NULL DEFAULT 'Ready for Immediate Pickup',
  claim_immediate_pickup_visible boolean NOT NULL DEFAULT true,

  claim_easy_approval_text text NOT NULL DEFAULT 'Easy Approval',
  claim_easy_approval_visible boolean NOT NULL DEFAULT true,

  claim_excellence_guaranteed_text text NOT NULL DEFAULT 'Excellence & Integrity Guaranteed',
  claim_excellence_guaranteed_visible boolean NOT NULL DEFAULT true,

  claim_warranty_text text NOT NULL DEFAULT '1-Year Warranty Included',
  claim_warranty_visible boolean NOT NULL DEFAULT true,

  disclaimer_text text NOT NULL DEFAULT 'Estimated monthly payments are for illustrative purposes only and do not constitute an official financing offer; final terms depend on down payment and verification.',
  hide_sold_vehicles boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2B. VEHICLES
CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  year integer NOT NULL CHECK (year >= 1980 AND year <= 2035),
  make text NOT NULL,
  model text NOT NULL,
  full_price integer NOT NULL CHECK (full_price >= 0),
  down_payment integer NOT NULL CHECK (down_payment >= 0),
  monthly_payment integer NULL CHECK (monthly_payment IS NULL OR monthly_payment >= 0),
  loan_term text NULL DEFAULT '24 Months',
  specs_line text NOT NULL DEFAULT '',
  mileage text NOT NULL DEFAULT '',
  transmission text NOT NULL DEFAULT 'Automatic',
  engine text NOT NULL DEFAULT '',
  drivetrain text NOT NULL DEFAULT '',
  exterior_color text NOT NULL DEFAULT '',
  interior_color text NOT NULL DEFAULT '',
  vin text NOT NULL DEFAULT '',
  images text[] NOT NULL DEFAULT '{}',
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'pending', 'sold')),
  is_sample boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON public.vehicles (is_featured, sort_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON public.vehicles (status);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON public.vehicles (full_price);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON public.vehicles (year);

DROP TRIGGER IF EXISTS trg_vehicles_updated_at ON public.vehicles;
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2C. LEADS (Public INSERT-only; Owner-only SELECT/UPDATE/DELETE)
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (length(trim(full_name)) >= 2 AND length(full_name) <= 120),
  name text NOT NULL DEFAULT '',
  phone text NOT NULL CHECK (length(trim(phone)) >= 7 AND length(phone) <= 40),
  email text NOT NULL CHECK (length(trim(email)) >= 5 AND length(email) <= 160),
  message text NOT NULL DEFAULT '' CHECK (length(message) <= 2000),
  vehicle_id uuid NULL REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_title text NULL CHECK (vehicle_title IS NULL OR length(vehicle_title) <= 160),
  vehicle_name text NULL CHECK (vehicle_name IS NULL OR length(vehicle_name) <= 160),
  source text NOT NULL DEFAULT 'financing' CHECK (source IN ('financing', 'vehicle_inquiry', 'contact')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'sold')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_status_created ON public.leads (status, created_at DESC);

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2D. TESTIMONIALS (Hidden on public site until owner adds real ones)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (length(trim(customer_name)) >= 2 AND length(customer_name) <= 120),
  vehicle_purchased text NOT NULL DEFAULT '' CHECK (length(vehicle_purchased) <= 140),
  location text NOT NULL DEFAULT '' CHECK (length(location) <= 120),
  quote text NOT NULL CHECK (length(trim(quote)) >= 5 AND length(quote) <= 1500),
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 3. EXPLICIT GRANTS (Prevents "permission denied for schema/table" errors)
-- =============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- site_settings
REVOKE ALL ON public.site_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;

-- vehicles
REVOKE ALL ON public.vehicles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.vehicles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.vehicles TO authenticated;

-- testimonials
REVOKE ALL ON public.testimonials FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;

-- leads (anon gets INSERT ONLY; NO SELECT/UPDATE/DELETE)
REVOKE ALL ON public.leads FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.leads TO authenticated;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- SITE SETTINGS POLICIES
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Owner can insert site settings" ON public.site_settings;
CREATE POLICY "Owner can insert site settings"
  ON public.site_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can update site settings" ON public.site_settings;
CREATE POLICY "Owner can update site settings"
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete site settings" ON public.site_settings;
CREATE POLICY "Owner can delete site settings"
  ON public.site_settings FOR DELETE
  TO authenticated
  USING (public.is_owner());

-- VEHICLES POLICIES
DROP POLICY IF EXISTS "Public can read vehicles" ON public.vehicles;
CREATE POLICY "Public can read vehicles"
  ON public.vehicles FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Owner can insert vehicles" ON public.vehicles;
CREATE POLICY "Owner can insert vehicles"
  ON public.vehicles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can update vehicles" ON public.vehicles;
CREATE POLICY "Owner can update vehicles"
  ON public.vehicles FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete vehicles" ON public.vehicles;
CREATE POLICY "Owner can delete vehicles"
  ON public.vehicles FOR DELETE
  TO authenticated
  USING (public.is_owner());

-- LEADS POLICIES (Public INSERT ONLY; NEVER readable by public)
DROP POLICY IF EXISTS "Public can submit leads" ON public.leads;
CREATE POLICY "Public can submit leads"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND length(trim(full_name)) >= 2
    AND length(trim(phone)) >= 7
    AND length(trim(email)) >= 5
  );

DROP POLICY IF EXISTS "Owner can read leads" ON public.leads;
CREATE POLICY "Owner can read leads"
  ON public.leads FOR SELECT
  TO authenticated
  USING (public.is_owner());

DROP POLICY IF EXISTS "Owner can update leads" ON public.leads;
CREATE POLICY "Owner can update leads"
  ON public.leads FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete leads" ON public.leads;
CREATE POLICY "Owner can delete leads"
  ON public.leads FOR DELETE
  TO authenticated
  USING (public.is_owner());

-- TESTIMONIALS POLICIES
DROP POLICY IF EXISTS "Public can read published testimonials" ON public.testimonials;
CREATE POLICY "Public can read published testimonials"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_owner());

DROP POLICY IF EXISTS "Owner can insert testimonials" ON public.testimonials;
CREATE POLICY "Owner can insert testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can update testimonials" ON public.testimonials;
CREATE POLICY "Owner can update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS "Owner can delete testimonials" ON public.testimonials;
CREATE POLICY "Owner can delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (public.is_owner());

-- =============================================================================
-- 5. SUPABASE STORAGE BUCKET & STRICT OWNER-ONLY WRITE POLICIES
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'vehicle-images',
  'vehicle-images',
  true,
  5242880, -- 5 MB max
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public can view vehicle images" ON storage.objects;
CREATE POLICY "Public can view vehicle images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'vehicle-images');

DROP POLICY IF EXISTS "Owner can upload vehicle images" ON storage.objects;
CREATE POLICY "Owner can upload vehicle images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'vehicle-images'
    AND public.is_owner()
  );

DROP POLICY IF EXISTS "Owner can update vehicle images" ON storage.objects;
CREATE POLICY "Owner can update vehicle images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'vehicle-images'
    AND public.is_owner()
  )
  WITH CHECK (
    bucket_id = 'vehicle-images'
    AND public.is_owner()
  );

DROP POLICY IF EXISTS "Owner can delete vehicle images" ON storage.objects;
CREATE POLICY "Owner can delete vehicle images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'vehicle-images'
    AND public.is_owner()
  );

-- =============================================================================
-- 6. SEED DEFAULT SITE SETTINGS & 8 SAMPLE VEHICLES (is_sample = true)
--    NOTE: Zero testimonials are seeded (only real owner-added reviews show).
-- =============================================================================
INSERT INTO public.site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.vehicles LIMIT 1) THEN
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
