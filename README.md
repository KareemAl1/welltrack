# WellTrack

**Your wellness, clearly.** A calm, light-mode personal health dashboard for tracking mood, sleep, water and exercise — with a warm, AI-written weekly insight from Claude.

> Built to demonstrate full-stack health data visualization and AI integration.

## What WellTrack does

- **Daily check-ins** — log mood (1–10), sleep hours, water (glasses), exercise (minutes), and an optional note in a few seconds.
- **30-day trends** — pastel area charts (rose, amber, teal, violet) for each metric so direction is obvious without the noise of dashboards.
- **Today summary + weekly stat cards** — average mood, average sleep, average water, total exercise this week.
- **AI weekly insight** — a streamed reflection from Claude based only on the days you've logged: one bright spot, one gentle nudge, one small concrete suggestion.
- **History** — recent entries with inline edit and delete.
- **Demo mode** — one-click "Try Demo" on the landing page logs you in as a shared demo user with 30 days of pre-seeded realistic data. No signup required.
- **Auth** — email + password with JWT in an httpOnly cookie.

## Tech stack

- **Next.js 14** (App Router) with **TypeScript**
- **PostgreSQL via Supabase** for storage
- **Recharts** for warm, pastel data visualisation
- **Anthropic API** (`@anthropic-ai/sdk`) with streaming for the weekly insight
- **Tailwind CSS** + a small set of custom CSS variables for the warm color system
- **JWT** auth via `jose`, stored in an httpOnly cookie
- **Vercel** for deployment

## Live demo

Live demo: _coming soon_ — replace this placeholder with the deployed Vercel URL.

## Setup

```bash
# 1. Install
npm install

# 2. Configure environment variables
cp .env.local.example .env.local
# then fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
# ANTHROPIC_API_KEY, and JWT_SECRET (any long random string).

# 3. Provision the database
# In the Supabase SQL editor, run the contents of supabase/schema.sql.

# 4. Run locally
npm run dev
# → http://localhost:3000
```

### Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key. |
| `ANTHROPIC_API_KEY` | Anthropic API key (used server-side for the weekly insight). |
| `JWT_SECRET` | Long random string used to sign the session JWT. |

### Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Set the four environment variables above in the Vercel project settings.
4. Deploy. Update the live demo link in this README.

## Project structure

```
src/
  app/
    page.tsx                  # Landing page (hero + mockup + CTAs)
    login/, signup/           # Auth pages
    dashboard/, trends/, history/   # Authed app pages
    api/
      auth/{login,signup,logout,me}/route.ts
      demo/route.ts           # Logs in as demo user, reseeds 30 days of data
      entries/route.ts        # GET list, POST upsert today
      entries/[id]/route.ts   # PATCH edit, DELETE remove
      insight/route.ts        # POST -> streams Claude's weekly summary
  components/                 # DashboardLayout, charts, forms, panels
  lib/
    supabase.ts               # Supabase client
    jwt.ts                    # Sign / verify session JWT, cookie helpers
    auth.ts                   # getSession() / requireSession()
    demo.ts                   # 30-day demo seed generator
supabase/schema.sql           # Tables: users, entries
```

## Design

Light mode only. Warm, calming, clean — Headspace meets Linear.

- Background `#FAFAF8`, primary accent rose/coral `#F43F5E`.
- Plus Jakarta Sans (Google Fonts).
- 16px rounded cards, soft shadows (`0 2px 12px rgba(0,0,0,0.06)`), generous whitespace.
- Pastel chart palette: rose, amber, teal, violet.

## Notes on auth & data

This app intentionally manages its own JWT-cookie auth rather than using Supabase Auth, so the same `users`/`entries` tables work whether you swap in another database later. Authorization happens in the Next.js API routes — every entries route requires a valid session and scopes queries by `user_id`.
