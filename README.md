# NutriLens

AI-powered nutrition and calorie tracking. Track calories with AI food recognition.

## Stack

- Expo SDK 54 / React Native / TypeScript
- expo-router (file-based routing)
- Supabase (Auth, Postgres, Storage)
- OpenAI GPT-4o vision via Supabase Edge Function
- TanStack React Query, custom SVG charts, custom UI kit

## Demo mode

If Supabase isn't configured (or env vars are placeholders), the app runs in
**demo mode**: profile, meals, water, weight, favorites and achievements are
persisted to local storage so every feature works without a backend.

## Getting started

```bash
npm install
cp .env.example .env   # then fill in real Supabase credentials
```

Run on iOS / Android / web:

```bash
npm run dev         # Expo dev server
npm run build:web   # static web export to dist/
```

`dist/index.html` is the launchable single-page site — serve it with any static
file server (e.g. `npx serve dist`). `vercel.json` is included for Vercel
deploys (build command `npm run build:web`, output `dist`).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |

## Supabase setup

The app expects a schema with tables `profiles`, `meals`, `foods`, `weights`,
`progress_photos`, `goals`, and `water_intake`, plus an edge function
`analyze-food` that calls OpenAI GPT-4o for food image analysis.

### Edge function env vars (set inside Supabase)

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-side only, in the `analyze-food` edge function |
| `OPENAI_BASE_URL` | Optional. Defaults to `https://api.openai.com/v1`. Point this at any OpenAI-compatible endpoint (e.g. a local proxy like `http://localhost:20128/v1`) when serving the function locally or through a reachable proxy. |