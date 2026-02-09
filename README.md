# GeoCargo

Next.js App Router + Supabase marketplace for loads and drivers.

## Stack

- Next.js (App Router)
- TypeScript strict
- TailwindCSS
- Supabase JS v2

## Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_UI_VARIANT=A
NEXT_PUBLIC_ENABLE_PREMIUM=true
NEXT_PUBLIC_ENABLE_BOOSTS=true
NEXT_PUBLIC_ENABLE_PHONE_GATING=false
```

`NEXT_PUBLIC_UI_VARIANT` supports:
- `A`: ultra minimal tabs + inline filters.
- `B`: same data with mobile bottom-sheet filters.
- `C`: stronger post CTA + map preview placeholder.

## Supabase Setup

Run SQL migration:

- `supabase/migrations/20260209190000_marketplace.sql`

Optional sample data:

- `supabase/seed.sql` (replace `USER_UUID_1`, `USER_UUID_2` first)

### Auth URL Configuration

In Supabase dashboard:

- Auth > URL Configuration
- Site URL: `https://<production-domain>`
- Redirect URLs:
  - `https://<production-domain>/auth/callback`
  - `http://localhost:3000/auth/callback`

Important:
- Set `NEXT_PUBLIC_SITE_URL=https://<production-domain>` in production.
- The app callback helper avoids localhost fallback in production config.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy

1. Deploy Next.js app.
2. Set production env vars (`NEXT_PUBLIC_SITE_URL` must be your real domain).
3. Apply Supabase migration SQL.
4. Configure Supabase Auth URLs exactly as above.

## Key Features

- Mobile-first load/driver feed with large text and actions.
- Tabs: `Find Load` and `Find Driver`.
- Filters: from/to, date, trailer, weight/capacity, sort.
- Posting flows: minimal required fields with validation.
- Cards: Call (`tel:`), WhatsApp (`wa.me`), Telegram (`t.me`).
- Reviews with 1-5 stars and average rating on driver cards.
- Boosts (`24h`, `72h`) with boosted-first sorting.
- Premium mock toggle with profile-based highlighting.
- Feature flags for UI variants and phone gating.
- Auth callback page for magic link/OAuth code exchange.
- Auth error screen for clear failure handling.

## Database and RLS Summary

- `profiles`: own read/update via RLS.
- `loads`: public read, authenticated create, owner update/delete.
- `drivers`: public read, authenticated create, owner update/delete.
- `reviews`: public read, authenticated create, reviewer update/delete.
- `boosts`: owner read/create (restricted).
- `subscriptions`: owner read/create/update (restricted).
- Trigger: `auth.users` insert auto-creates `profiles` row.
- Indexed fields include route/date/trailer and listing dates.

## TEST PLAN

1. Anonymous user can open dashboard and read loads/drivers.
2. Anonymous user cannot create load/driver/review/boost/subscription.
3. Register with email, confirm via `/auth/callback`, session lands on dashboard.
4. Login with password and magic link both work.
5. Sign out returns to login and session refresh is stable.
6. Create load with required fields; verify appears in `Find Load`.
7. Create driver with required fields; verify appears in `Find Driver`.
8. Filters by city/date/trailer/weight-capacity work.
9. Sorting modes work (`Boosted first`, `Newest`, `Soonest`).
10. Rate driver (1-5 stars + comment) and verify average updates.
11. Boost own listing (24h/72h) and verify badge + feed ordering.
12. Toggle premium (mock) and verify premium badge/highlight behavior.
13. Change `NEXT_PUBLIC_UI_VARIANT` to `A`, `B`, `C` and verify same data, different UI.
14. Dark mode date input remains readable.
15. Empty state renders when filters produce no records.
