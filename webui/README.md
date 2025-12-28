# Web UI

Modern web version of the Distance Education System using the same Supabase + API backend as `mobileui`.

## Setup

1. Copy env:
   - `cp .env.example .env`
2. Install deps from repo root:
   - `npm install`
3. Run:
   - `npm run dev:web`

## Env

`VITE_PUBLIC_API_URL` should match your server base URL, e.g. `http://localhost:3000/api/v1`.
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` should match your Supabase project.

