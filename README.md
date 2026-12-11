# ANDREW PRIME GROUP — Luxury Automotive Dealership Web Application

Production-ready dark-luxury dealership storefront and private owner-only admin console built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Supabase**.

---

## Features

- **Dark Luxury Storefront**: Deep-navy (`#090D16` / `#0F172A`) and crimson-red (`#DC2626` / `#EF4444`) aesthetic matching the ANDREW PRIME GROUP brand identity.
- **Floating 3-Input Inventory Search (Zero Dropdowns)**: Real-time + submit filtering by Max Price (`<=`), Car Make/Model/Title, and Year.
- **Equal-Height Vehicle Cards**: Dynamic per-vehicle `$X DOWN PAYMENT` badge, year-free title, optional monthly column (auto-hidden when unset), editable/hideable warranty line, direct pre-filled WhatsApp & Call actions, and mobile-friendly Vehicle Detail Modal (multi-photo gallery, full specs, read-only financing summary, and direct inquiry form).
- **Lead Capture & Anti-Spam**: Financing pre-approval form & vehicle inquiry form with Zod validation, XSS sanitization, silent honeypot (mobile autofill safe), and server-side rate limiting.
- **Zero Fabricated Testimonials**: The Testimonials section and navigation link remain completely hidden until the owner publishes real customer reviews from the admin console.
- **Private Owner-Only Admin Dashboard** at `/andrew-manage-9x74kp`:
  - Single pre-created owner account verified server-side via Supabase Auth + `OWNER_USER_ID` + RLS (`public.is_owner()`).
  - Persistent sessions, automatic inactivity timeout, and server-side login rate limiting.
  - Full Vehicle CRUD with **Live Card Preview**, multi-photo uploads to Supabase Storage (`vehicle-images`, JPG/PNG/WebP only, max 5 MB, magic-byte validated), Featured/Sold toggles, Status selector, Duplicate vehicle, and one-click **Delete all sample vehicles**.
  - Leads Manager (`new` / `contacted` / `sold`) with direct WhatsApp & Call follow-up buttons.
  - Site Settings & Real Testimonials Manager with **Live Brand & Hero Preview** before saving.

---

## Step-by-Step Setup Guide

### 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings -> API** and note:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - *(Never copy or use the `service_role` key in this app.)*

### 2. Disable Public Sign-Ups & Create the Single Owner Account
1. In Supabase Dashboard, go to **Authentication -> Providers -> Email** (or **Authentication -> Settings**) and **disable "Allow new users to sign up"**.
2. Go to **Authentication -> Users -> Add user -> Create new user**.
3. Enter your private owner email and a strong password, check **Auto Confirm User**, and click **Create user**.
4. Copy the newly created user's **User UID (UUID)** from the Users table.

### 3. Run the Database Schema (`supabase-schema.sql`)
1. Open `supabase-schema.sql` in the project root.
2. Locate the clearly commented line near the top:
   ```sql
   AND (select auth.uid())::text = 'PASTE_OWNER_USER_ID_HERE'; -- <-- PASTE OWNER USER UUID HERE
   ```
3. Replace `PASTE_OWNER_USER_ID_HERE` with your exact Owner User UID from Step 2.
4. Copy the entire contents of `supabase-schema.sql`, paste into **Supabase Dashboard -> SQL Editor**, and click **Run**.
5. This creates:
   - Tables: `site_settings`, `vehicles`, `leads`, `testimonials`
   - All required `GRANT` permissions for `anon` and `authenticated` roles (zero permission-denied errors)
   - Strict single-owner Row Level Security (RLS) policies
   - Public-read / owner-write Storage bucket `vehicle-images` (JPG/PNG/WebP only, 5 MB max)
   - Default site settings + 8 realistic sample vehicles (`is_sample = true`)

### 4. Configure Environment Variables
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   OWNER_USER_ID=your-owner-user-uuid
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ADMIN_SESSION_TIMEOUT_MINUTES=30
   ```

### 5. Install Dependencies & Run Locally
```bash
npm install
npm run dev
```
- Public storefront: `http://localhost:3000`
- Private owner dashboard: `http://localhost:3000/andrew-manage-9x74kp`

> **Replacing Sample Vehicles**: Sign in to `/andrew-manage-9x74kp`, add your real inventory, and click **"Delete all sample vehicles"** in the amber banner before launching to production.

> **Logo & Vehicle Images**: Place your custom logo at `public/images/logo.jpg` (or upload a new one anytime inside Site Settings -> Change Logo). If the file is missing, a circular emblem placeholder renders automatically.

---

## Pre-Launch Security Verification Checklist

1. **Private Admin Route Protection**:
   - Visit `/andrew-manage-9x74kp` in an incognito browser: confirm only the login gate is shown and zero vehicles/leads data is loaded.
   - Verify `robots.txt` and `sitemap.xml` do **not** mention `/andrew-manage-9x74kp`.
   - Inspect response headers on `/andrew-manage-9x74kp`: confirm `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`.
   - Confirm no admin/login/edit links or references exist anywhere on `/` or in public page source.
2. **Public Visitor RLS Enforcement**:
   - Using the anon key (e.g., via curl or browser DevTools), verify:
     - `SELECT` on `vehicles` succeeds.
     - `INSERT` / `UPDATE` / `DELETE` on `vehicles`, `site_settings`, `testimonials` fails with RLS violation.
     - `SELECT` on `leads` returns 0 rows / permission denied.
     - `INSERT` on `leads` succeeds via `/api/leads`.
     - Storage upload/delete to `vehicle-images` fails without owner session.
3. **Owner Auth Hardening**:
   - Confirm Supabase public sign-ups are disabled.
   - Test 6 failed login attempts on `/andrew-manage-9x74kp` to verify rate limiting activates.
   - Leave an admin session idle past `ADMIN_SESSION_TIMEOUT_MINUTES` to confirm automatic logout.
4. **HTTPS & Security Headers**:
   - Deploy behind HTTPS (e.g., Vercel) so HSTS (`Strict-Transport-Security`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and CSP headers are enforced.
