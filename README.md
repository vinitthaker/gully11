# Gully11 — Private Fantasy IPL League

Gully11 is an open-source Progressive Web App for running a **private fantasy cricket league with your friends** during the IPL. Create a group, invite friends with a link, pick a fantasy XI for every match, follow live points, and settle up at the end of the season with the fewest possible payments.

It is built for small "gully" groups: no public contests, no ads, just a shared ledger and a leaderboard.

## Features

- **Private groups** — create a league and invite friends with a shareable link. Sign in with Google.
- **Fantasy team builder** — pick an XI per match within a credit budget, with captain (2×) and vice-captain (1.5×) multipliers. Player roles and credits are kept in line with mainstream fantasy platforms.
- **Live scoring** — scorecards are pulled from the Cricbuzz API (via RapidAPI) and turned into fantasy points automatically. A scheduled job refreshes scores every few minutes during live matches and finalizes results once a match is complete.
- **Dream11-style scoring engine** — runs, boundaries, milestones, wickets, hauls, catches, run-outs, stumpings, maidens, ducks, plus strike-rate and economy bonuses when the data is available ([`src/lib/scoring.ts`](src/lib/scoring.ts)).
- **Compare teams** — see your XI side by side with anyone else's for a match.
- **Leaderboard & ledger** — season standings and per-match results for each group.
- **Debt simplification** — settlements work out the minimum number of payments needed to square up the group ([`src/utils/balance.ts`](src/utils/balance.ts)).
- **Installable PWA** — works on Android and iOS home screens, with pull-to-refresh and an in-app update prompt.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Zustand, React Router |
| Backend | Supabase (Postgres, Row Level Security, Auth, Edge Functions) |
| Scheduled scoring | Vercel Serverless Function ([`api/refresh-scores.ts`](api/refresh-scores.ts)) or Supabase Edge Function ([`supabase/functions/refresh-scores`](supabase/functions/refresh-scores)) |
| Cricket data | Cricbuzz API via RapidAPI, behind a server-side proxy |
| Analytics | PostHog (optional) |
| Hosting | Vercel |

## Project structure

```
api/                    Vercel functions: Cricbuzz proxy and score refresh
public/                 PWA icons and static assets
src/
  components/           Shared UI (AppShell, TabBar, Card, LoginGate, …)
  hooks/                Auth, live scoring, PWA install
  lib/                  Supabase client, data access, scoring engine, cricket APIs
  pages/                Route screens (matches, create team, leaderboard, settlements, …)
  store/                Zustand store
  types/                Shared TypeScript types
  utils/                Balances, currency, IPL helpers, player data
supabase/
  migrations/           Schema, IPL schedule, player seed data, RLS fixes
  functions/            Edge Function for score refresh
```

## Getting started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project with Google sign-in turned on
- A [RapidAPI](https://rapidapi.com) key for the Cricbuzz API (for live scores)

### 1. Install

```bash
git clone https://github.com/vinitthaker/gully11.git
cd gully11
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | PostHog analytics (optional) |
| `RAPIDAPI_KEY` / `RAPIDAPI_HOST` | Cricbuzz API on RapidAPI. Server-side only. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side only, for the score-refresh function. |

Only `VITE_`-prefixed variables are bundled into the browser code, so secrets must never use that prefix. The app calls Cricbuzz through its own `/api/cricbuzz` proxy ([`api/cricbuzz.ts`](api/cricbuzz.ts)), which adds the RapidAPI key on the server. During `npm run dev`, Vite serves the same proxy.

### 3. Set up the database

Run the SQL files in [`supabase/migrations`](supabase/migrations) in order against your Supabase project, either with the Supabase CLI:

```bash
supabase db push
```

or by pasting them into the SQL editor. They create the tables, load the IPL 2026 schedule and seed player data.

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:5175.

### 5. Live score refresh (optional)

Deploy either `api/refresh-scores.ts` (Vercel) or `supabase/functions/refresh-scores` (Supabase) and call it on a schedule, for example every 3 minutes from a cron service, while matches are live.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Contributing

Issues and pull requests are welcome. Good places to start:

- Updating player credits and roles for new seasons (see the migrations in `supabase/migrations`)
- Support for other tournaments beyond the IPL
- Tests for the scoring engine and debt simplification

Please open an issue to discuss larger changes before starting on them.

## License

Released under the [MIT License](LICENSE).

## Disclaimer

Gully11 is a hobby project for friends tracking their own private league. It is not affiliated with the IPL, BCCI, Dream11, Cricbuzz or any franchise. Team and player names are used for identification only.
