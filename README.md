# CARLOS CLASSIC MOTORS — Vintage & American Muscle Cars

Production-ready dark obsidian, brushed chrome-silver, and vintage crimson dealership web application for **CARLOS CLASSIC MOTORS** (`VINTAGE & MUSCLE CARS • NATIONWIDE`), built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Supabase**.

---

## Brand & Contact Configuration
- **Dealership**: CARLOS CLASSIC MOTORS (`VINTAGE & MUSCLE CARS • NATIONWIDE`)
- **Phone / WhatsApp**: `+1 (227) 209-2682` (`https://wa.me/12272092682`, `tel:+12272092682`)
- **Email**: `carlosclassicmotors@gmail.com` (`mailto:carlosclassicmotors@gmail.com`)
- **Social Handle**: `@carlosclassicmotors`
- **Custom Heritage Vector Logo**: `public/images/carlos-logo.svg`
- **Hero Gallery Showroom Cover**: `public/images/carlos-hero-showroom.jpg`

---

## Supabase Setup & Migration

### Fresh Supabase Project
1. Create your single owner account in **Supabase Dashboard -> Authentication -> Users -> Add user**, and disable public sign-ups in **Authentication -> Providers -> Email**.
2. Paste your Owner User UID into `supabase-schema.sql` (replacing `PASTE_OWNER_USER_ID_HERE`) and run it in **SQL Editor**.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `OWNER_USER_ID`, and `NEXT_PUBLIC_SITE_URL`.

### Upgrading an Existing Supabase Project
- Run `supabase-carlos-rebrand.sql` in **Supabase Dashboard -> SQL Editor** to:
  - Relax `vehicles_year_check` to `1920..2035` so classic model years (1955–1979) save cleanly.
  - Update `site_settings` (`id = 1`) to **CARLOS CLASSIC MOTORS**.
  - Seed the 4 collector classic legends (`is_sample = true`) if no real client classics (`is_sample = false`) exist yet, while keeping all real vehicles, leads, and owner authentication intact.

### Running Locally
```bash
npm install
npm run dev
```
- Public storefront: `http://localhost:3000`
- Private owner admin console: `http://localhost:3000/andrew-manage-9x74kp`
