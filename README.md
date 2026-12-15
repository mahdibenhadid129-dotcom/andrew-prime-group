# MICHEAL'S AUTO SALES — Affordable Used Cars & Easy Financing

Production-ready dark-luxury charcoal, emerald forest-green, and metallic gold dealership web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Supabase**.

---

## Brand & Contact Configuration
- **Dealership**: MICHEAL'S AUTO SALES (`AFFORDABLE USED CARS • EASY FINANCING`)
- **Phone / WhatsApp / SMS**: `+1 (332) 270-7352` (`https://wa.me/13322707352`, `sms:+13322707352`)
- **TikTok**: `@micheals.auto.sal4` (`https://www.tiktok.com/@micheals.auto.sal4`)
- **Custom Vector Logo**: `public/images/micheals-logo.svg`
- **Hero Showroom Cover**: `public/images/micheals-hero-showroom.jpg`

---

## Supabase Setup & Rebrand Migration

### Fresh Supabase Project
1. Create your single owner account in **Supabase Dashboard -> Authentication -> Users -> Add user**, and disable public sign-ups in **Authentication -> Providers -> Email**.
2. Paste the Owner User UID into `supabase-schema.sql` (replacing `PASTE_OWNER_USER_ID_HERE`) and run it in **SQL Editor**.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `OWNER_USER_ID`, and `NEXT_PUBLIC_SITE_URL`.

### Upgrading an Existing Supabase Project
- Run `supabase-micheals-rebrand.sql` in **Supabase Dashboard -> SQL Editor** to update `site_settings` (`id = 1`) and refresh the 4 featured Micheal's Auto Sales showcase vehicles (`is_sample = true`) while preserving any real client vehicles (`is_sample = false`), leads, and owner authentication.

### Running Locally
```bash
npm install
npm run dev
```
- Public storefront: `http://localhost:3000`
- Private owner admin console: `http://localhost:3000/andrew-manage-9x74kp`
