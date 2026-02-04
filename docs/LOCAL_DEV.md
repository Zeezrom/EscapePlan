# Local Development

## Prereqs
- Node.js 20+
- A Postgres database (recommended: Supabase Postgres or local Postgres)

## Setup
1. Copy `env.example` to `.env.local` and fill in values.
2. Install deps:
   - `npm i`

## Database
1. Ensure `DATABASE_URL` points at your Postgres instance.
2. Run migrations:
   - `npm run db:migrate`
3. Seed demo data:
   - `npm run db:seed`

### Using `env.local` (no dot)
This repo is configured to load environment variables from `env.local` via `dotenv-cli` in npm scripts.
If you prefer, you can rename it to `.env.local`, but it’s not required.

### Note: Prisma engine download behind corporate TLS
If Prisma CLI fails to download engines due to a self-signed cert, you can temporarily run:

```powershell
$env:NODE_TLS_REJECT_UNAUTHORIZED=0; npm run db:migrate
```

This is **dev-only**; do not use this in production environments.

## Run the app
- `npm run dev`
- Open `http://localhost:3000`

## Docker (recommended)
This repo includes `docker-compose.yml` with:
- `db`: Postgres 16
- `app`: Next.js dev server

### Start
1. `docker compose up --build`
2. In a second terminal:
   - `docker compose exec app npm run db:deploy`
   - `docker compose exec app npm run db:seed`

Then open `http://localhost:3001` and use invite code **`DEMO-INVITE`**.

### Notes
- Docker uses `env.docker` which is mounted into the container as `env.local`, so existing npm scripts work unchanged.
- If you change Prisma schema, regenerate migrations (Phase 2: add a proper migration workflow).

## MVP Demo Accounts / Invites
- Seed creates:
  - **Village**: `Demo Village` (`demo-village`)
  - **Chief/Admin** (user record): `chief@demo.local` (sign-in depends on your email provider)
  - **Invite code**: `DEMO-INVITE`

## Temporary: Demo Mode (no DB / no Docker)
If your organization blocks Docker networking or Postgres access, you can temporarily enable **Demo Mode**:
- Set `NEXT_PUBLIC_DEMO_MODE="1"` in `env.local`
- Start the app normally: `npm run dev`
- On `/redeem-invite`, enter `DEMO-INVITE` and a handle, and you’ll see an **Enter Demo Mode** button.

This is **dev-only** and should not be enabled in production.

## Supabase Realtime (Chat)
This MVP uses Supabase Realtime subscriptions to the Postgres `Message` table.

You must:
- Use Supabase Postgres (or another Postgres + Realtime setup)
- Enable Realtime for the relevant tables
- Configure RLS appropriately (Phase 2: strict RLS policies; MVP assumes trusted environment)

