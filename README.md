# NutriLens — AI Nutrition Tracking

<p align="center">
  <strong>Snap a meal → AI estimates calories & macros → hit your goals.</strong><br/>
  Expo + React Native + Supabase + OpenAI Vision
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2054-000020?style=flat&logo=expo" alt="Expo SDK 54" />
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=flat&logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=flat&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript" alt="TypeScript" />
</p>

---

## Features

| Area | What it does |
|------|--------------|
| **AI Food Scanner** | Photo → GPT-4o vision → editable foods → one-tap log. Gracefully falls back to manual search in demo mode. |
| **Food Search** | 100+ curated foods, favorites, recent, portion multiplier, meal-type selector. |
| **Barcode** | EAN/UPC live scan (native) + manual entry fallback (web). |
| **Home Dashboard** | Calorie ring (SVG), macros, hydration, streak, recent, meals by type. |
| **Progress** | 7/14/30-day calories/macros, weight & body-fat trends (SVG), BMI, photos. |
| **Achievements** | 12 badges with progress — streaks, logs, hydration, weight. |
| **Settings** | Theme (persisted), units, goals (auto-calculated targets), weight log, export, delete. |
| **Demo Mode** | Works with **zero backend** — localStorage-backed store, so every feature is testable on first clone. |

## Stack

- **Expo SDK 54** / React Native / TypeScript (strict)
- **expo-router** file-based routing + typed routes
- **Supabase** (Auth, Postgres, Storage, Edge Functions)
- **OpenAI GPT-4o vision** via `supabase/functions/analyze-food`
- **TanStack React Query** for server state, **react-native-svg** for charts
- Custom UI kit (`Card`, `Button`, `Input`, `Sheet`, `SegmentedControl`, `ProgressRing`, `BarChart`, `LineChart`)

## Demo Mode

If `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` are missing or placeholders, the app runs fully offline:

- Profile, meals, water, weights, photos, goals, favorites & recent are persisted to `localStorage` (web) / memory (native)
- Mirrors the real Supabase schema, so switching to a real backend is seamless

## Quick Start

```bash
npm install
cp .env.example .env   # fill in Supabase credentials for real backend (optional)
npm run dev            # Expo dev server — iOS / Android / web
```

Other commands:

```bash
npm run web            # web-only dev
npm run build:web      # static export to dist/ (Vercel / any static host)
npm run typecheck      # tsc --noEmit
npm run lint           # expo lint
```

`dist/index.html` is the launchable single-page site. `vercel.json` handles SPA rewrites.

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `EXPO_PUBLIC_SUPABASE_URL` | No (demo) | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | No (demo) | Supabase anon key (≥40 chars) |

Edge function env (set in **Supabase Dashboard → Edge Functions → Secrets**):

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY` | Server-side only |
| `OPENAI_BASE_URL` | Optional — default `https://api.openai.com/v1` (point at a proxy for local dev) |

## Supabase Setup

Expected tables: `profiles`, `meals`, `foods`, `weights`, `progress_photos`, `goals`, `water_intake`

Plus an Edge Function `analyze-food` (Deno) that calls OpenAI vision. See `supabase/functions/analyze-food/index.ts`.

1. Create a Supabase project.
2. Run the schema (example in `supabase/` or adapt to your migration workflow).
3. Deploy the function: `supabase functions deploy analyze-food --no-verify-jwt`
4. Set `OPENAI_API_KEY` in function secrets.
5. Paste `EXPO_PUBLIC_SUPABASE_URL` + anon key into `.env`.

## Project Structure

```
app/
  _layout.tsx              # Theme + Auth + Query providers, splash, web frame
  index.tsx                # Marketing landing page (Head, responsive hero, features)
  (onboarding)/            # goal → details flow
  (tabs)/                  # home / add / camera / search / barcode / analytics / achievements / settings
components/                # Card, Button, Input, Sheet, SegmentedControl, ProgressRing, BarChart, LineChart, …
lib/
  demo-store.ts            # localStorage-backed offline store (full feature parity)
  services.ts              # withDemoFallback wrapper — real Supabase or demo
  supabase.ts              # safe init — never throws on empty placeholders
  auth-context.tsx         # profile load + optimistic updates
  theme-context.tsx        # dark/light with persistence + system sync
  nutrition.ts             # Mifflin-St Jeor, TDEE, macro targets
  food-db.ts               # 100+ foods + barcode map
  achievements.ts          # 12 badges
  types.ts                 # domain types
supabase/functions/analyze-food/  # GPT-4o vision edge function
```

## Design Decisions

- **Offline-first** — no white screen when env is missing; every screen is usable in demo.
- **SVG charts** — `react-native-svg` for crisp rings & lines (no border hacks).
- **Accessibility** — `accessibilityRole`/`accessibilityLabel` on actionable controls, `ProgressRing` is a `progressbar`.
- **Performance** — `staleTime`/`gcTime` tuned, `useMemo` for totals, `useFocusEffect` with soft refetch (no invalidation storms).
- **Type safety** — `strict` TS, typed routes, exhaustive `MealType`/`GoalType`.

## Deployment

- **Vercel**: `npm run build:web` → `dist` (already configured in `vercel.json`)
- Any static host: serve `dist/` (e.g. `npx serve dist`)

## License

MIT — do what you want, but attribution is appreciated.
